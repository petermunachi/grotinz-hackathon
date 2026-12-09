import Document, { DocumentContext, DocumentInitialProps, Head, Html, Main, NextScript } from "next/document";
import { ServerStyleSheet } from "styled-components";

export default class MyDocument extends Document {
  static async getInitialProps(ctx: DocumentContext): Promise<DocumentInitialProps> {
    const sheet = new ServerStyleSheet();
    const originalRenderPage = ctx.renderPage;

    try {
      ctx.renderPage = () =>
        originalRenderPage({
          enhanceApp: (App) => (props) => sheet.collectStyles(<App {...props} />) as any,
        });

      const initialProps = await Document.getInitialProps(ctx);
      return {
        ...initialProps,
        styles: (
          <>
            {initialProps.styles}
            {sheet.getStyleElement()}
          </>
        ),
      };
    } finally {
      sheet.seal();
    }
  }
  // below is completely optional...
  // create a custom 'render' method for SEO tags
  render() {
    return (
      <Html lang="en" id="app-container">
        <Head>
          <link rel="manifest" href="/manifest.json" />
          <link rel="apple-touch-icon" sizes="192x192" href="/icon-192x192.png" />
          <link rel="apple-touch-icon" sizes="256x256" href="/icon-256x256.png" />
          <link rel="apple-touch-icon" sizes="384x384" href="/icon-384x384.png" />
          <link rel="apple-touch-icon" sizes="512x512" href="/icon-512x512.png" />
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" />
          <link href="https://fonts.googleapis.com/css2?family=Poppins&display=swap" rel="stylesheet" />
          <meta name="theme-color" content="#050507" />
          <meta
            name="description"
            content="Grotinz is a community deployed and maintained instance of the decentralized Grotinz protocol, hosted and served on the distributed, peer-to-peer file network Interplanetary File System (IPFS)."
          />
          {/* Next-PWA Library */}
          <meta name="apple-mobile-web-app-capable" content="yes" />
          <meta name="apple-mobile-web-app-status-bar-style" content="default" />
          <meta name="format-detection" content="telephone=no" />
          <meta name="mobile-web-app-capable" content="yes" />
          <script
            type="text/javascript"
            dangerouslySetInnerHTML={{
              __html: `(function(c,l,a,r,i,t,y){ c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)}; t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i; y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y); })(window, document, "clarity", "script", "sjfxrfgm2g");`,
            }}
          />
          <script async src="https://www.googletagmanager.com/gtag/js?id=G-FCRXZJQ3RD"></script>
          <script
            dangerouslySetInnerHTML={{
              __html: `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', 'G-FCRXZJQ3RD');`,
            }}
          />
        </Head>
        <body className="bg-bgGray">
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}
