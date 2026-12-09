import React from "react";
import { Trans } from "@lingui/react/macro";
import networkConfig from "config/networkConfig";
import { CHAINS } from "utils/chains";
import { shortenAddress } from "utils/helpers";
import {
  formatBps,
  formatDurationSeconds,
  formatE18Rate,
  formatNaviAmount,
  formatNaviTimestamp,
  formatReferralFeeBreakdown,
  formatUsdcAmount,
} from "utils/naviFormat";
import { NaviProtocolConfig } from "web3Api/naviContract";

type Props = {
  config: NaviProtocolConfig | null;
  loading: boolean;
  error: string | null;
};

function ConfigSection({
  title,
  children,
}: {
  title: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-md border border-gray-200 bg-gray-50 p-4">
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-700">{title}</h3>
      <dl className="grid gap-2 sm:grid-cols-2">{children}</dl>
    </div>
  );
}

function ConfigRow({
  label,
  value,
  description,
  mono = false,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  description?: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="text-sm">
      <dt className="text-gray-500">{label}</dt>
      {description ? <dd className="mt-0.5 text-xs text-gray-500">{description}</dd> : null}
      <dd className={`font-medium text-gray-900 ${mono ? "font-mono text-xs break-all" : ""}`}>{value}</dd>
    </div>
  );
}

function AddressLink({ address }: { address: string }) {
  if (!address || address === "0x0000000000000000000000000000000000000000") {
    return <Trans>Not set</Trans>;
  }
  const explorerUrl = `${CHAINS[networkConfig.networkId].blockExplorerUrls}/address/${address}`;
  return (
    <a href={explorerUrl} target="_blank" rel="noopener noreferrer" className="text-coolBlue hover:underline">
      {shortenAddress(address)}
    </a>
  );
}

const UNISWAP_POOL_NETWORK_SLUG: Partial<Record<number, string>> = {
  137: "polygon",
};

function getUniswapPoolUrl(poolAddress: string): string | null {
  const slug = UNISWAP_POOL_NETWORK_SLUG[networkConfig.networkId];
  if (!slug) {
    return null;
  }
  return `https://app.uniswap.org/explore/pools/${slug}/${poolAddress}`;
}

function PoolLinks({ poolAddress }: { poolAddress: string }) {
  const uniswapUrl = getUniswapPoolUrl(poolAddress);

  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
      <AddressLink address={poolAddress} />
      {uniswapUrl && (
        <>
          <span className="text-gray-400">·</span>
          <a
            href={uniswapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-coolBlue hover:underline"
          >
            <Trans>View on Uniswap</Trans>
          </a>
        </>
      )}
    </span>
  );
}

const NaviProtocolConfigPanel: React.FC<Props> = ({ config, loading, error }) => {
  if (loading && !config) {
    return (
      <div className="rounded-lg bg-white p-6 shadow">
        <p className="text-sm text-gray-500">
          <Trans>Loading on-chain protocol parameters…</Trans>
        </p>
      </div>
    );
  }

  if (!config) {
    return (
      <div className="rounded-lg bg-white p-6 shadow">
        <p className="text-sm text-amber-700">
          {error ? (
            <Trans>Failed to load on-chain protocol parameters: {error}</Trans>
          ) : (
            <Trans>Unable to load on-chain protocol parameters. Check your RPC connection and try Refresh.</Trans>
          )}
        </p>
      </div>
    );
  }

  const { creatorLock, emission, consolation, feeRouter, buyback, mom, referral, naviToken } = config;
  const referralFees = formatReferralFeeBreakdown(
    referral.bettorReferralFeePercentE18.toString(),
    referral.creatorReferralFeePercentE18.toString(),
  );

  return (
    <div className="rounded-lg bg-white shadow">
      <div className="border-b border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900">
          <Trans>Protocol parameters</Trans>
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          <Trans>Live on-chain configuration for this NAVI deployment.</Trans>
        </p>
      </div>

      <div className="space-y-4 p-6">
        <ConfigSection title={<Trans>Creator lock</Trans>}>
          <ConfigRow label={<Trans>Lock amount</Trans>} value={`${formatNaviAmount(BigInt(creatorLock.lockAmount.toString()))} NAVIT`} />
          <ConfigRow label={<Trans>Free market allowance</Trans>} value={creatorLock.freeMarketAllowance.toString()} />
          <ConfigRow label={<Trans>Vault</Trans>} value={<AddressLink address={creatorLock.vaultAddress} />} mono />
        </ConfigSection>

        <ConfigSection title={<Trans>Emissions</Trans>}>
          <ConfigRow label={<Trans>Current week</Trans>} value={emission.currentWeek} />
          <ConfigRow label={<Trans>Week duration</Trans>} value={formatDurationSeconds(emission.weekDuration)} />
          <ConfigRow
            label={<Trans>Start timestamp</Trans>}
            value={formatNaviTimestamp(String(emission.startTimestamp))}
          />
          <ConfigRow
            label={<Trans>Last advanced</Trans>}
            value={
              emission.lastAdvancedAt > 0
                ? formatNaviTimestamp(String(emission.lastAdvancedAt))
                : "—"
            }
          />
          <ConfigRow
            label={<Trans>Week 0 emission</Trans>}
            value={`${formatNaviAmount(BigInt(emission.weekZeroEmission.toString()))} NAVIT`}
          />
          <ConfigRow label={<Trans>Split</Trans>} value="98% consolation / 2% reserve" />
          <ConfigRow label={<Trans>Consolation pool</Trans>} value={<AddressLink address={emission.consolationPool} />} mono />
          <ConfigRow label={<Trans>Protocol reserve</Trans>} value={<AddressLink address={emission.protocolReserve} />} mono />
        </ConfigSection>

        <ConfigSection title={<Trans>Consolation vesting</Trans>}>
          <ConfigRow label={<Trans>Cliff</Trans>} value={formatDurationSeconds(consolation.cliffDuration)} />
          <ConfigRow label={<Trans>Release duration</Trans>} value={formatDurationSeconds(consolation.releaseDuration)} />
          <ConfigRow
            label={<Trans>Claims enabled</Trans>}
            value={consolation.claimsEnabled ? <Trans>Yes</Trans> : <Trans>No</Trans>}
          />
          <ConfigRow
            label={<Trans>Vault NAVIT balance</Trans>}
            value={`${formatNaviAmount(BigInt(consolation.balance.toString()))} NAVIT`}
          />
        </ConfigSection>

        <ConfigSection title={<Trans>Fee router</Trans>}>
          {feeRouter ? (
            <>
              <ConfigRow label={<Trans>Router</Trans>} value={<AddressLink address={feeRouter.address} />} mono />
              <ConfigRow label={<Trans>Ops share</Trans>} value={formatBps(feeRouter.opsShareBps)} />
              <ConfigRow label={<Trans>Buyback share</Trans>} value={formatBps(feeRouter.buybackShareBps)} />
              <ConfigRow
                label={<Trans>Min net platform share</Trans>}
                value={formatBps(feeRouter.minNetPlatformShareBps)}
              />
              <ConfigRow label={<Trans>Buyback USDC</Trans>} value={<AddressLink address={feeRouter.buybackUsdc} />} mono />
              <ConfigRow
                label={<Trans>Payment → USDC swap</Trans>}
                value={<AddressLink address={feeRouter.paymentTokenToUsdcSwap} />}
                mono
              />
            </>
          ) : (
            <ConfigRow label={<Trans>Status</Trans>} value={<Trans>Not wired on MOM</Trans>} />
          )}
        </ConfigSection>

        <ConfigSection title={<Trans>Buyback</Trans>}>
          <ConfigRow label={<Trans>Contract</Trans>} value={<AddressLink address={buyback.address} />} mono />
          <ConfigRow label={<Trans>Min clip</Trans>} value={`${formatUsdcAmount(buyback.minClip.toString())} USDC`} />
          <ConfigRow label={<Trans>USDC balance</Trans>} value={`${formatUsdcAmount(buyback.usdcBalance.toString())} USDC`} />
          <ConfigRow label={<Trans>Max slippage</Trans>} value={formatBps(buyback.maxSlippageBps)} />
          <ConfigRow
            label={<Trans>TWAP window</Trans>}
            value={
              buyback.twapSeconds != null ? (
                formatDurationSeconds(buyback.twapSeconds)
              ) : buyback.adapterKind === "mock" ? (
                <Trans>N/A — mock adapter uses synthetic TWAP</Trans>
              ) : (
                <Trans>Not set on swap adapter</Trans>
              )
            }
          />
          <ConfigRow label={<Trans>TWAP max deviation</Trans>} value={formatBps(buyback.twapMaxDeviationBps)} />
          <ConfigRow
            label={<Trans>NAVIT / USDC pool</Trans>}
            description={
              buyback.adapterKind === "mock" ? (
                <Trans>Informational only — the mock swap adapter does not use this pool.</Trans>
              ) : undefined
            }
            value={
              buyback.poolAddress ? (
                <PoolLinks poolAddress={buyback.poolAddress} />
              ) : buyback.adapterKind === "mock" ? (
                <Trans>Not used by mock adapter</Trans>
              ) : (
                <Trans>Not found</Trans>
              )
            }
            mono
          />
          <ConfigRow
            label={<Trans>Min pool liquidity</Trans>}
            description={
              <Trans>
                Buyback skips if the swap adapter reports pool liquidity below this threshold.
              </Trans>
            }
            value={buyback.minPoolLiquidity.toString()}
          />
          <ConfigRow
            label={<Trans>Paused</Trans>}
            value={buyback.paused ? <Trans>Yes</Trans> : <Trans>No</Trans>}
          />
          <ConfigRow label={<Trans>USDC token</Trans>} value={<AddressLink address={buyback.usdc} />} mono />
          <ConfigRow label={<Trans>USDC → NAVIT swap</Trans>} value={<AddressLink address={buyback.usdcToNaviSwap} />} mono />
        </ConfigSection>

        <ConfigSection title={<Trans>Market operations (MOM)</Trans>}>
          <ConfigRow label={<Trans>Max total fee rate</Trans>} value={formatE18Rate(mom.maxTotalFeeRateE18.toString())} />
          <ConfigRow label={<Trans>Platform fee rate</Trans>} value={formatE18Rate(mom.platformFeeRateE18.toString())} />
          <ConfigRow
            label={<Trans>Challenge window</Trans>}
            value={formatDurationSeconds(mom.challengeWindowSeconds.toNumber())}
          />
          <ConfigRow label={<Trans>Consolation vault</Trans>} value={<AddressLink address={mom.consolationVault} />} mono />
          <ConfigRow label={<Trans>Creator lock vault</Trans>} value={<AddressLink address={mom.creatorLockVault} />} mono />
          <ConfigRow label={<Trans>Fee router</Trans>} value={<AddressLink address={mom.feeRouter} />} mono />
        </ConfigSection>

        <ConfigSection title={<Trans>Referrals</Trans>}>
          <div className="col-span-full mb-1 text-sm text-gray-600">
            <Trans>
              Referral rewards are configured as direct shares of the platform fee (protocol fee).
              The total below is bettor + creator; each row also shows that referrer&apos;s share of
              the combined referral pool.
            </Trans>
          </div>
          <ConfigRow
            label={<Trans>Total referral allocation</Trans>}
            value={
              <Trans>{referralFees.totalOfProtocolFee} of protocol fee</Trans>
            }
          />
          <ConfigRow
            label={<Trans>Bettor referrer</Trans>}
            value={
              <Trans>
                {referralFees.bettorOfProtocolFee} of protocol fee ({referralFees.bettorShareOfReferralPool}{" "}
                of referral pool)
              </Trans>
            }
          />
          <ConfigRow
            label={<Trans>Creator referrer</Trans>}
            value={
              <Trans>
                {referralFees.creatorOfProtocolFee} of protocol fee ({referralFees.creatorShareOfReferralPool}{" "}
                of referral pool)
              </Trans>
            }
          />
        </ConfigSection>

        <ConfigSection title={<Trans>NAVIT token</Trans>}>
          <ConfigRow label={<Trans>Token</Trans>} value={<AddressLink address={naviToken.address} />} mono />
          <ConfigRow label={<Trans>Max supply</Trans>} value={`${formatNaviAmount(BigInt(naviToken.maxSupply.toString()))} NAVIT`} />
          <ConfigRow label={<Trans>Total supply</Trans>} value={`${formatNaviAmount(BigInt(naviToken.totalSupply.toString()))} NAVIT`} />
        </ConfigSection>
      </div>
    </div>
  );
};

export default NaviProtocolConfigPanel;
