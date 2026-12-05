import {type DidString} from '@atproto/syntax'

import {BRAND, brandDid, brandUrl, webUrl} from '#/lib/brand'
import packageJson from '#/../package.json'

/**
 * The semver version of the app, as defined in `package.json.`
 *
 * N.B. The fallback is needed for Render.com deployments
 */
export const RELEASE_VERSION: string =
  process.env.EXPO_PUBLIC_RELEASE_VERSION || packageJson.version

/**
 * The env the app is running in e.g. development, testflight, production, e2e
 */
export const ENV: string = process.env.EXPO_PUBLIC_ENV as
  'production' | 'testflight' | 'development' | 'e2e' | (string & {})

/**
 * Indicates whether the app is running in TestFlight
 */
export const IS_TESTFLIGHT = ENV === 'testflight'

/**
 * Indicates whether the app is `__DEV__`
 */
export const IS_DEV = __DEV__

/**
 * Indicates whether the app is running in a test environment
 */
export const IS_E2E = ENV === 'e2e'

/**
 * Indicates whether the app is `__DEV__` or TestFlight
 */
export const IS_INTERNAL = IS_DEV || IS_TESTFLIGHT

/**
 * The commit hash that the current bundle was made from. The user can
 * see the commit hash in the app's settings along with the other version info.
 * Useful for debugging/reporting.
 */
export const BUNDLE_IDENTIFIER: string =
  process.env.EXPO_PUBLIC_BUNDLE_IDENTIFIER || 'dev'

/**
 * This will always be in the format of YYMMDDHH, so that it always increases
 * for each build. This should only be used for analytics reporting and shouldn't
 * be used to identify a specific bundle.
 */
export const BUNDLE_DATE: number =
  process.env.EXPO_PUBLIC_BUNDLE_DATE === undefined
    ? 0
    : Number(process.env.EXPO_PUBLIC_BUNDLE_DATE)

/**
 * The log level for the app.
 */
export const LOG_LEVEL = (process.env.EXPO_PUBLIC_LOG_LEVEL || 'info') as
  'debug' | 'info' | 'warn' | 'error'

/**
 * Enable debug logs for specific logger instances
 */
export const LOG_DEBUG: string = process.env.EXPO_PUBLIC_LOG_DEBUG || ''

/**
 * The DID of the Bluesky appview to proxy to
 */
export const BLUESKY_PROXY_DID: DidString =
  process.env.EXPO_PUBLIC_BLUESKY_PROXY_DID || brandDid('api')

/**
 * The PDS used for sign up and as the default sign in provider
 */
export const DEFAULT_SERVICE_URL: string =
  process.env.EXPO_PUBLIC_DEFAULT_SERVICE || brandUrl('pds')

/**
 * The public appview used for logged-out requests
 */
export const PUBLIC_API_URL: string =
  process.env.EXPO_PUBLIC_PUBLIC_API || brandUrl('api')

/**
 * Krao's web app, which also hosts pages native apps embed (eg the YouTube
 * player)
 */
export const KRAO_WEB_URL: string =
  process.env.EXPO_PUBLIC_KRAO_WEB_URL || webUrl()

/**
 * Krao's public website, home of the help center and the policy pages (terms,
 * privacy, community guidelines...)
 */
export const KRAO_SITE_URL: string =
  process.env.EXPO_PUBLIC_KRAO_SITE_URL || webUrl()

/**
 * The handle domain of accounts on Krao's PDS, with its leading dot. Profile
 * URLs drop it: `<domain>/lan` is the profile of `lan.<domain>`.
 */
export const KRAO_HANDLE_DOMAIN: string = (() => {
  const domain: string =
    process.env.EXPO_PUBLIC_KRAO_HANDLE_DOMAIN || `.${BRAND.domain}`
  return (domain.startsWith('.') ? domain : `.${domain}`).toLowerCase()
})()

/**
 * Krao indexer serving net.krao.* queries (linked wallets etc)
 */
export const KRAO_INDEXER_URL: string =
  process.env.EXPO_PUBLIC_KRAO_INDEXER_URL || brandUrl('indexer')

/**
 * Krao gate service holding token-gated post content, and the DID it answers
 * to (the audience of the service auth tokens sent to it)
 */
export const KRAO_GATE_URL: string =
  process.env.EXPO_PUBLIC_KRAO_GATE_URL || KRAO_INDEXER_URL

/**
 * Krao's link preview service (cardyb-compatible `/v1/extract` and
 * `/v1/image`), served by the indexer
 */
export const KRAO_LINK_PREVIEW_URL: string =
  process.env.EXPO_PUBLIC_KRAO_LINK_PREVIEW_URL || KRAO_INDEXER_URL

/**
 * Krao's favicon service (`/v1/favicon?url=`, a PNG of at most 64px), used when
 * a profile link is added. Unset by default: no icon is stored for new links.
 */
export const KRAO_LINK_FAVICON_URL: string =
  process.env.EXPO_PUBLIC_KRAO_LINK_FAVICON_URL || ''

/**
 * Krao's Safelink lookup (`/safelink/check?u=`), asked when a profile link is
 * added. Unset by default: links are not checked on save.
 */
export const KRAO_SAFELINK_URL: string =
  process.env.EXPO_PUBLIC_KRAO_SAFELINK_URL || ''

/**
 * Krao's image CDN origin, which serves a profile link's stored favicon blob
 * (`/img/avatar_thumbnail/plain/<did>/<cid>@png`). Unset by default: such
 * icons fall back to a globe.
 */
export const KRAO_IMG_CDN_URL: string =
  process.env.EXPO_PUBLIC_KRAO_IMG_CDN_URL || ''

/**
 * Krao's GIF service (the indexer): relays Tenor/Klipy media and forwards GIF
 * search. Search needs an API key on the server, so the GIF picker only shows
 * when KRAO_GIF_SEARCH is enabled.
 */
export const KRAO_GIF_URL: string =
  process.env.EXPO_PUBLIC_KRAO_GIF_URL || KRAO_INDEXER_URL
export const KRAO_GIF_SEARCH: boolean =
  process.env.EXPO_PUBLIC_KRAO_GIF_SEARCH === 'true'

/**
 * The trending topics home screen widget (native only) reads the trends
 * service and is branded for it. Off unless Krao runs that service; app.config.js
 * reads the same variable to include the widget extension in a build.
 */
export const KRAO_TRENDING_WIDGET: boolean =
  process.env.EXPO_PUBLIC_KRAO_TRENDING_WIDGET === 'true'

/**
 * Krao's post embed service (a bskyembed deployment). "Embed post" is hidden
 * until one is configured.
 */
export const KRAO_EMBED_URL: string =
  process.env.EXPO_PUBLIC_KRAO_EMBED_URL || ''

/**
 * Krao's link shortener (bskylink-compatible, on the indexer), used to share
 * starter packs; short links are `<this URL>/<code>`
 */
export const KRAO_SHORT_LINK_URL: string =
  process.env.EXPO_PUBLIC_KRAO_SHORT_LINK_URL || `${KRAO_INDEXER_URL}/s`

/** Krao's share card images for starter packs (on the indexer) */
export const KRAO_OGCARD_URL: string =
  process.env.EXPO_PUBLIC_KRAO_OGCARD_URL || `${KRAO_INDEXER_URL}/ogcard`

/**
 * Krao's video service (app.bsky.video.* upload and transcoding) and its DID.
 * Video uploads are off until one is configured.
 */
export const KRAO_VIDEO_URL: string =
  process.env.EXPO_PUBLIC_KRAO_VIDEO_URL || ''
export const KRAO_VIDEO_DID: string =
  process.env.EXPO_PUBLIC_KRAO_VIDEO_DID || ''

/** Krao's chat service URL for signed-out reads; unset, there are none */
export const KRAO_CHAT_URL: string = process.env.EXPO_PUBLIC_KRAO_CHAT_URL || ''
export const KRAO_GATE_DID: string =
  process.env.EXPO_PUBLIC_KRAO_GATE_DID || brandDid('gate')

/**
 * Krao's rewards service (referral codes, points, identity verification) and
 * the DID it answers to (the audience of the service auth tokens sent to it)
 */
export const KRAO_REWARDS_URL: string =
  process.env.EXPO_PUBLIC_KRAO_REWARDS_URL || brandUrl('rewards')
export const KRAO_REWARDS_DID: string =
  process.env.EXPO_PUBLIC_KRAO_REWARDS_DID || brandDid('rewards')

/**
 * Krao's "popular" feed, the app's Discover feed. Its owner may be given by
 * handle; the app resolves it to a DID on startup (see initKraoServices).
 */
export const KRAO_DISCOVER_FEED: string =
  process.env.EXPO_PUBLIC_KRAO_DISCOVER_FEED ||
  `at://${BRAND.social.officialHandle}/app.bsky.feed.generator/popular`

/**
 * Krao's Vietnamese-language feed (at-uri; the owner may be a handle). When
 * set, new accounts whose app language is Vietnamese get it pinned too.
 */
export const KRAO_VI_FEED: string = process.env.EXPO_PUBLIC_KRAO_VI_FEED || ''

/**
 * Krao's moderation service (labeler), by DID or handle. It labels content
 * for everyone and receives reports and appeals. Unset, no app labeler is
 * used.
 */
export const KRAO_LABELER: string = process.env.EXPO_PUBLIC_KRAO_LABELER || ''

/**
 * Enables a built-in test wallet (the public Hardhat dev key) for local
 * development without a browser wallet extension. Never enable in production.
 */
export const KRAO_DEV_WALLET: boolean =
  process.env.EXPO_PUBLIC_KRAO_DEV_WALLET === 'true'

/**
 * WalletConnect (Reown) Cloud project ID. On native it connects wallet apps
 * (link a wallet, tip, open gated posts); native wallets stay off when unset.
 * Web uses the browser's own wallet and does not need it.
 */
export const WALLETCONNECT_PROJECT_ID: string =
  process.env.EXPO_PUBLIC_WALLETCONNECT_PROJECT_ID || ''

/**
 * JSON-RPC of the local dev chain (Anvil) that the dev wallet sends
 * transactions through.
 */
export const KRAO_DEV_RPC_URL: string =
  process.env.EXPO_PUBLIC_KRAO_DEV_RPC_URL || 'http://localhost:8545'

/**
 * The DID of the chat service to proxy to
 */
export const CHAT_PROXY_DID: DidString =
  process.env.EXPO_PUBLIC_CHAT_PROXY_DID || brandDid('chat')

/**
 * Metrics API host. Metrics are disabled when unset.
 */
export const METRICS_API_HOST: string =
  process.env.EXPO_PUBLIC_METRICS_API_HOST || ''

/**
 * Growthbook API host. Feature flags fall back to defaults when unset.
 */
export const GROWTHBOOK_API_HOST: string =
  process.env.EXPO_PUBLIC_GROWTHBOOK_API_HOST ||
  (METRICS_API_HOST ? `${METRICS_API_HOST}/gb` : '')

/**
 * Growthbook client key
 */
export const GROWTHBOOK_CLIENT_KEY: string =
  process.env.EXPO_PUBLIC_GROWTHBOOK_CLIENT_KEY || ''

/**
 * Sentry DSN for telemetry
 */
export const SENTRY_DSN: string | undefined = process.env.EXPO_PUBLIC_SENTRY_DSN

/**
 * Sentry release name. Sentry only compares releases by version when they're
 * named `package@version` - a bare version gets ordered by when its release
 * record was created, which makes "resolved in release" regress on events
 * from older builds. The package matches the native SDK's default release
 * name. Source map uploads must use the same name, see `SENTRY_RELEASE` in
 * the CI workflows, `Dockerfile` and `scripts/post-web-build.js`.
 */
export const SENTRY_RELEASE = `xyz.blueskyweb.app@${RELEASE_VERSION}`

/**
 * Bitdrift API key. If undefined, Bitdrift should be disabled.
 */
export const BITDRIFT_API_KEY: string | undefined =
  process.env.EXPO_PUBLIC_BITDRIFT_API_KEY

/**
 * GCP project ID which is required for native device attestation. On web, this
 * should be unset and evaluate to 0.
 */
export const GCP_PROJECT_ID: number =
  process.env.EXPO_PUBLIC_GCP_PROJECT_ID === undefined
    ? 0
    : Number(process.env.EXPO_PUBLIC_GCP_PROJECT_ID)

/*
 * Krao: Bluesky's geolocation, live-event and app-config workers have no Krao
 * counterpart, so the app calls them only when a URL is set (`*_DEV_URL` in
 * development, `EXPO_PUBLIC_*_URL` in a build; see `.env.example`). Unset, the
 * app uses its built-in defaults without a request.
 */

/** URL of the IP geolocation worker, if any */
export const GEOLOCATION_URL: string | undefined =
  (IS_DEV && process.env.GEOLOCATION_DEV_URL) ||
  process.env.EXPO_PUBLIC_GEOLOCATION_URL ||
  undefined

/** URL of the live-event config worker, if any */
export const LIVE_EVENTS_URL: string | undefined =
  (IS_DEV && process.env.LIVE_EVENTS_DEV_URL) ||
  process.env.EXPO_PUBLIC_LIVE_EVENTS_URL ||
  undefined

/** URL of the app-config worker, if any */
export const APP_CONFIG_URL: string | undefined =
  (IS_DEV && process.env.APP_CONFIG_DEV_URL) ||
  process.env.EXPO_PUBLIC_APP_CONFIG_URL ||
  undefined
