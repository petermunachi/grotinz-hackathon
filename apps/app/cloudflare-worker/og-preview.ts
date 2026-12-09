/**
 * Cloudflare Worker for generating Open Graph previews for /m/{vm_intId} URLs
 * 
 * This worker intercepts requests to prediction market pages and generates
 * HTML with Open Graph meta tags for social media previews.
 * 
 * Supports previews for:
 * - Facebook (Open Graph)
 * - Twitter/X (Twitter Cards)
 * - LinkedIn (Open Graph)
 * - WhatsApp (Open Graph)
 * - Telegram (Open Graph)
 * - Discord (Open Graph)
 * - Slack (Open Graph)
 * 
 * Supports URL format:
 * - /m/{vm_intId} (clean path)
 */

interface Env {
  GRAPHQL_QUERIES_URL: string;
  SITE_URL: string;
}

interface VirtualMarket {
  id: string;
  intId: string;
  title: string;
  description: string | null;
  state: string;
  videoSrc: string | null;
  opponents: Array<{
    id: string;
    title: string;
    image: string | null;
  }>;
  outcomes: Array<{
    index: number;
    title: string;
    totalSupply: string;
  }>;
  winningOutcome: {
    index: number;
    title: string;
  } | null;
  paymentToken: {
    symbol: string;
    name: string;
  };
  totalSupply: string;
  bonusAmount: string;
}

interface GraphQLResponse {
  data: {
    virtualMarkets: VirtualMarket[];
  };
}

const OG_QUERY = `
  query VirtualMarketOG($vfIntId: String!) {
    virtualMarkets(where: { intId: $vfIntId }) {
      id
      intId
      title
      description
      state
      videoSrc
      opponents {
        id
        title
        image
      }
      outcomes {
        index
        title
        totalSupply
      }
      winningOutcome {
        index
        title
      }
      paymentToken {
        symbol
        name
      }
      totalSupply
      bonusAmount
    }
  }
`;

/**
 * Extract vm_intId from URL pattern /m/{vm_intId}
 */
function extractVmIntId(url: string): string | null {
  try {
    const urlObj = new URL(url);
    
    // Extract from pathname: /m/{vm_intId}
    const pathMatch = urlObj.pathname.match(/^\/m\/(?<vmIntId>\d+)$/);
    if (pathMatch && pathMatch.groups) {
      return pathMatch.groups.vmIntId;
    }
    
    return null;
  } catch (e) {
    return null;
  }
}

/**
 * Fetch virtual market data from GraphQL endpoint
 */
async function fetchVirtualMarketData(
  vmIntId: string,
  graphqlUrl: string
): Promise<VirtualMarket | null> {
  try {
    const response = await fetch(graphqlUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: OG_QUERY,
        variables: {
          vfIntId: vmIntId,
        },
      }),
    });

    if (!response.ok) {
      return null;
    }

    const result: GraphQLResponse = await response.json();
    
    if (result.data?.virtualMarkets?.length > 0) {
      return result.data.virtualMarkets[0];
    }
    
    return null;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Error fetching virtual market data:', error);
    return null;
  }
}

/**
 * Generate Open Graph HTML
 */
function generateOGHTML(
  vm: VirtualMarket,
  siteUrl: string,
  requestUrl: string
): string {
  const title = vm.title || 'Grotinz Prediction Market';
  const description = vm.description || 
    `Join the prediction market: ${vm.outcomes.map(o => o.title).join(' vs ')}`;
  
  let imageUrl = `${siteUrl}/icon-512x512.png`;
  
  if (vm.opponents && vm.opponents.length > 0 && vm.opponents[0].image) {
    imageUrl = vm.opponents[0].image;
  } else if (vm.videoSrc) {
    imageUrl = `${siteUrl}/icon-512x512.png`;
  }
  
  // Convert IPFS URLs to IPFS gateway URLs
  if (imageUrl && imageUrl.startsWith('ipfs://')) {
    const ipfsHash = imageUrl.replace('ipfs://', '');
    imageUrl = `https://ipfs.io/ipfs/${ipfsHash}`;
  } else if (imageUrl && !imageUrl.startsWith('http')) {
    imageUrl = `${siteUrl}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
  }
  
  const outcomesText = vm.outcomes
    .map(o => `${o.title} (${parseFloat(o.totalSupply).toFixed(2)} ${vm.paymentToken.symbol})`)
    .join(' | ');
  
  const fullDescription = vm.winningOutcome
    ? `${description} - Winner: ${vm.winningOutcome.title}`
    : `${description} - ${outcomesText}`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(fullDescription)}">
  
  <!-- Open Graph / Facebook / LinkedIn / WhatsApp -->
  <meta property="og:url" content="${escapeHtml(requestUrl)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(fullDescription)}">
  <meta property="og:image" content="${escapeHtml(imageUrl)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${escapeHtml(title)}">
  <meta property="og:site_name" content="Grotinz">
  <meta property="og:locale" content="en_US">
  
  <!-- Twitter -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:site" content="@Grotinz">
  <meta property="twitter:domain" content="${new URL(requestUrl).hostname}">
  <meta property="twitter:url" content="${escapeHtml(requestUrl)}">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(fullDescription)}">
  <meta name="twitter:image" content="${escapeHtml(imageUrl)}">
  <meta name="twitter:image:alt" content="${escapeHtml(title)}">
  
  <!-- LinkedIn -->
  <meta property="linkedin:owner" content="Grotinz">
  
  <!-- Telegram -->
  <meta property="telegram:channel" content="@Grotinz">
  
  <!-- Additional meta tags for better compatibility -->
  <meta name="theme-color" content="#000000">
  <link rel="canonical" href="${escapeHtml(requestUrl)}">
</head>
<body>
</body>
</html>`;
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

/**
 * Main worker handler
 */
const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    
    if (!url.pathname.startsWith('/m/')) {
      return new Response('Not Found', { status: 404 });
    }
    
    const vmIntId = extractVmIntId(request.url);
    
    if (!vmIntId) {
      return new Response('Invalid URL format. Expected /m/{vm_intId}', { 
        status: 400 
      });
    }
    
    const userAgent = (request.headers.get('user-agent') || '').toLowerCase();
    const bots = [
      // Facebook
      'facebookbot', 'facebook crawler', 'facebookexternalhit',
      // Twitter/X
      'twitterbot', 'tweetmemebot',
      // LinkedIn
      'linkedinbot', 'linkedin',
      // WhatsApp
      'whatsapp', 'whatsappbot',
      // Telegram
      'telegrambot', 'telegram',
      // Discord
      'discordbot', 'discord',
      // Slack
      'slackbot', 'slack',
      // Generic
      'bot', 'crawler', 'spider', 'preview', 'embed'
    ];
    
    const graphqlUrl = env.GRAPHQL_QUERIES_URL;
    const siteUrl = env.SITE_URL;
    
    if (!siteUrl) {
      return new Response('Site URL not configured', { status: 500 });
    }
    
    // Construct the redirect URL to the actual site
    const redirectUrl = `${siteUrl}${url.pathname}${url.search}`;
    
    if (vmIntId && bots.some(bot => userAgent.includes(bot))) {
      if (!graphqlUrl) {
        return new Response('GraphQL endpoint not configured', { status: 500 });
      }
      
      const vm = await fetchVirtualMarketData(vmIntId, graphqlUrl);
      
      if (!vm) {
        return new Response('Prediction market not found', { status: 404 });
      }
      
      const html = generateOGHTML(vm, siteUrl, request.url);
      
      return new Response(html, {
        headers: {
          'Content-Type': 'text/html',
          'Cache-Control': 'no-store',
        },
      });
    } else {
      return Response.redirect(redirectUrl, 307);
    }
  },
};

export default worker;

