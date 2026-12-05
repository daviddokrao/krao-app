import {type ID as PolicyUpdate202508} from '#/components/PolicyUpdateOverlay/updates/202508/config'
import {type SessionRecord} from '#/analytics/identifiers/session'
import {type StoredChecklist} from '#/features/checklist/steps'
import {type Gif} from '#/features/gifPicker/types'
import {type InviteThemeKey} from '#/features/inviteFriends/themes'
import {type PaymentRecord} from '#/features/membership/logic'
import {type MiniAppGrant} from '#/features/miniapp/grants'
import {type PendingTipRecord} from '#/features/tips/pendingTips'
import {type Geolocation} from '#/geolocation/types'

/**
 * Data that's specific to the device and does not vary based account
 */
export type Device = {
  /**
   * Formerly managed by StatSig, this is the migrated stable ID for the
   * device, used with our logging and metrics tracking.
   */
  deviceId?: string
  /** Analytics session ID with creation, native lifecycle, or web activity time. */
  analyticsSession?: SessionRecord

  fontScale: '-2' | '-1' | '0' | '1' | '2'
  fontFamily: 'system' | 'theme'
  lastNuxDialog: string | undefined

  /**
   * Geolocation config, fetched from the IP service. This previously did
   * double duty as the "status" for geolocation state, but that has since
   * moved here to the client.
   *
   * @deprecated use `mergedGeolocation` instead
   */
  geolocation?: {
    countryCode: string | undefined
    regionCode: string | undefined
    ageRestrictedGeos: {
      countryCode: string
      regionCode: string | undefined
    }[]
    ageBlockedGeos: {
      countryCode: string
      regionCode: string | undefined
    }[]
  }

  /**
   * The raw response from the geolocation service, if available. We
   * cache this here and update it lazily on session start.
   */
  geolocationServiceResponse?: Geolocation
  /**
   * The GPS-based geolocation, if the user has granted permission.
   */
  deviceGeolocation?: Geolocation
  /**
   * The merged geolocation, combining `geolocationServiceResponse` and
   * `deviceGeolocation`, with preference to `deviceGeolocation`.
   */
  mergedGeolocation?: Geolocation

  trendingBetaEnabled: boolean
  devMode: boolean
  demoMode: boolean
  activitySubscriptionsNudged?: boolean
  threadgateNudged?: boolean
  inviteFriendsFollowersPromoDismissed?: boolean
  /**
   * Whether the trending topics widget was installed the last time we checked,
   * so `trendingWidget:installed` and `trendingWidget:uninstalled` are only
   * logged when that changes.
   */
  trendingWidgetInstalled?: boolean
  pendingOTAUpdate?: {
    attemptedAt: number
    channel: string
    updateId: string
  }
  /**
   * Selected color theme for the Invite Friends QR card.
   */
  inviteFriendsThemeKey?: InviteThemeKey

  /**
   * Policy update overlays. New IDs are required for each new announcement.
   */
  policyUpdateDebugOverride?: boolean
  [PolicyUpdate202508]?: boolean

  /**
   * Krao: DIDs that the configured Discover feed owner and labeler handles
   * resolved to, so later starts need not wait for the network.
   */
  kraoServiceDids?: {
    /** KRAO_SERVICES_CONFIG when they were resolved */
    config: string
    feedOwnerDid?: string
    labelerDid?: string
  }
  /** Krao: the referral code from the last krao.net/join/<code> link */
  kraoPendingReferralCode?: {code: string; savedAt: number}
  /** Krao: the first-open check for an invite code that came with the install is done */
  kraoDeferredCodeChecked?: boolean
  /** Krao: the consent given at sign-up, until it is recorded for the account */
  kraoPendingConsent?: {
    handle?: string
    version: string
    items: string[]
    savedAt: number
  }
  /** Krao: tips whose transfer was sent but whose record is not written yet */
  kraoPendingTips?: {did: string; rkey: string; record: PendingTipRecord}[]
  /** Krao: membership payments sent but not recorded yet */
  kraoPendingPayments?: {did: string; rkey: string; record: PaymentRecord}[]
  /** Krao: what each account allowed each Mini App (by app uri and cid) */
  kraoMiniAppGrants?: MiniAppGrant[]
}

export type Account = {
  searchTermHistory?: string[]
  searchAccountHistory?: string[]

  /**
   * The ISO date string of when this account's birthdate was last updated on
   * this device.
   */
  birthdateLastUpdatedAt?: string

  lastSelectedHomeFeed?: string

  /**
   * Recently selected GIFs in the GIF picker. Most recent first, capped at 20.
   */
  recentGifs?: Gif[]

  /**
   * Cached from preferences (`bskyAppState.isBetaUser`) so the GrowthBook
   * `isBetaUser` attribute can be set synchronously at analytics init, before
   * beta-gated features (e.g. SearchV2Enable) are first evaluated. Written back
   * when preferences load.
   *
   * Scoped per account, since `isBetaUser` is account-specific preference data.
   * Reading it globally would let a beta account's value leak into a non-beta
   * account after a switch, until that account's preferences loaded.
   */
  isBetaUser?: boolean

  /**
   * The account's subscribed labeler DIDs, cached from preferences so the
   * `atproto-accept-labelers` header can be configured synchronously at
   * session start, before preferences load. Eventually consistent: rewritten
   * on every preferences fetch (see `saveLabelers` in
   * `#/state/session/moderation`). Until the first fetch lands there is
   * simply no cache entry and initial requests go out without per-account
   * labeler headers.
   */
  labelers?: string[]

  /** Krao: progress of the new-user checklist, and whether it was closed */
  kraoChecklist?: StoredChecklist

  /**
   * Whether the share sheet last found any recent chats to show. Read when the
   * sheet opens, so an account without chats doesn't get a grid of
   * placeholders that then collapses. Unset until the sheet has loaded chats
   * once.
   */
  shareSheetHasChats?: boolean
}
