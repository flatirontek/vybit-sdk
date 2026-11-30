// ==================== SDK Configuration ====================

/**
 * Configuration for Vybit Developer API client.
 * Supports authentication via API key or OAuth2 access token.
 */
export interface VybitAPIConfig {
  /** Developer API key from Vybit developer portal. If not provided, falls back to VYBIT_API_KEY environment variable */
  apiKey?: string;
  /** OAuth2 access token (Bearer token). If not provided, falls back to VYBIT_ACCESS_TOKEN environment variable */
  accessToken?: string;
  /** Base URL for API calls (defaults to production) */
  baseUrl?: string;
}

/**
 * OAuth2 configuration for Vybit authentication
 */
export interface OAuth2Config {
  /** OAuth2 client ID from your Vybit developer account */
  clientId: string;
  /** OAuth2 client secret from your Vybit developer account. Optional for public clients using PKCE. */
  clientSecret?: string;
  /** Redirect URI that matches your Vybit app configuration */
  redirectUri: string;
}

// ==================== OAuth2 Types ====================

/**
 * OAuth2 token response from successful authentication
 */
export interface TokenResponse {
  /** Access token for authenticated API calls */
  access_token: string;
  /** Token type (typically "Bearer") */
  token_type: string;
  /** Token expiration time in seconds (optional) */
  expires_in?: number;
  /** Refresh token for token renewal (optional) */
  refresh_token?: string;
  /** Space-separated scopes granted to the access token, e.g. "openid email rw" */
  scope?: string;
  /**
   * OpenID Connect ID token (RS256 JWT), present only when the `openid` scope was granted.
   * Verify it against the keys at https://app.vybit.net/.well-known/jwks.json
   */
  id_token?: string;
}

/**
 * OpenID Connect UserInfo claims for the person who authorized an access token
 */
export interface UserInfo {
  /** Stable Vybit account key of the person who authorized the app */
  sub: string;
  /** Account email address (requires the `email` scope) */
  email?: string;
  /** True only when the sign in provider verified this address (requires the `email` scope) */
  email_verified?: boolean;
}

/**
 * Options for generating OAuth2 authorization URLs
 */
export interface AuthorizationUrlOptions {
  /** Custom state parameter for security (auto-generated if not provided) */
  state?: string;
  /**
   * Requested scopes (space-separated). `rw` is always granted; add `openid` to receive an
   * `id_token` and `email` for the `email` / `email_verified` claims, e.g. "openid email rw"
   */
  scope?: string;
  /** OpenID Connect nonce, echoed back in the `id_token` to prevent replay (up to 512 characters) */
  nonce?: string;
  /** Pre-computed S256 code challenge for PKCE flow */
  codeChallenge?: string;
  /** Code challenge method (default: 'S256') */
  codeChallengeMethod?: string;
}

// ==================== Pagination & Search ====================

/**
 * Pagination parameters for collection endpoints
 */
export interface PaginationParams {
  /** Number of records to skip */
  offset?: number;
  /** Maximum number of records to return (max: 100) */
  limit?: number;
}

/**
 * Search parameters for collection endpoints
 */
export interface SearchParams extends PaginationParams {
  /** Text search query */
  search?: string;
}

// ==================== API Responses ====================

/**
 * API health status response
 */
export interface StatusResponse {
  /** API operational status */
  status: 'up' | 'down';
}

/**
 * User profile information
 */
export interface Profile {
  /** Unique user identifier */
  key: string;
  /** User's display name */
  name: string;
  /** User's email address */
  email: string;
  /** Plan name, e.g. "Free" or "Pro"; null when the plan is unknown */
  tier: string | null;
}

/**
 * Usage metrics and tier limits
 */
export interface Meter {
  /** Plan name, e.g. "Free" or "Pro"; null when the plan is unknown */
  tier: string | null;
  /** Maximum vybits allowed */
  cap_vybits: number;
  /** Maximum daily notifications */
  cap_daily: number;
  /** Maximum monthly notifications */
  cap_monthly: number;
  /** Current number of vybits created */
  number_vybits: number;
  /** Notifications triggered today */
  count_daily: number;
  /** Notifications triggered this month */
  count_monthly: number;
  /** When the monthly count will reset (null if no monthly period has started) */
  monthly_reset_dts: string | null;
}

// ==================== Vybits ====================

/**
 * Vybit notification configuration
 */
export interface Vybit {
  /** Unique vybit identifier */
  key: string;
  /** Vybit display name */
  name: string;
  /** Detailed vybit description */
  description?: string;
  /** Key of the sound to play */
  soundKey: string;
  /** Vybit status */
  status?: 'on' | 'off';
  /** Vybit type (legacy field) */
  type?: string;
  /** Unique key for triggering this vybit via webhook */
  triggerKey?: string;
  /** Unique key for subscribing to this vybit */
  subscriptionKey?: string;
  /** How this vybit is triggered */
  triggerType: 'webhook' | 'schedule' | 'geofence' | 'integration' | 'reminders';
  /** Configuration specific to the trigger type */
  triggerSettings?: any;
  /** Vybit visibility and access control */
  access?: 'public' | 'private' | 'unlisted';
  /** Default message displayed with notifications (max 1024 characters) */
  message?: string;
  /** Default plain-text log saved with each notification (max 10,000 characters); a trigger's own log replaces it */
  log?: string;
  /** Default image URL for notifications (must be a direct link to a JPG, PNG, or GIF image) */
  imageUrl?: string;
  /** Default URL to open when notification is tapped */
  linkUrl?: string;
  /** Geofence configuration (for geofence trigger type) */
  geofence?: any;
  /** Count of users subscribed to this vybit */
  numberFollowers?: number;
  /** Who can trigger this vybit */
  sendPermissions?: 'owner_subs' | 'subs_owner' | 'subs_group';
  /** How a sender's own payload becomes this vybit's notification; null when there is none */
  webhookMapping?: StoredWebhookMapping | null;
  /** Key of the user who owns this vybit */
  personKey?: string;
  /** When the vybit was created */
  createdAt?: string;
  /** When the vybit was last updated */
  updatedAt?: string;
}

/**
 * Parameters for creating a new vybit
 */
export interface VybitCreateParams {
  /** Vybit display name */
  name: string;
  /** Detailed vybit description */
  description?: string;
  /** Key of the sound to play (defaults to a system sound if not provided) */
  soundKey?: string;
  /** Vybit status (on = active, off = disabled, defaults to "on") */
  status?: 'on' | 'off';
  /** How this vybit is triggered (defaults to "webhook") */
  triggerType?: 'webhook' | 'schedule' | 'geofence' | 'integration' | 'reminders';
  /** Configuration specific to the trigger type */
  triggerSettings?: any;
  /** Vybit visibility and access control (defaults to "private") */
  access?: 'public' | 'private' | 'unlisted';
  /** Default message displayed with notifications (max 1024 characters; null or "" leaves the field empty) */
  message?: string | null;
  /** Default plain-text log saved with each notification (max 10,000 characters; null or "" leaves the field empty) */
  log?: string | null;
  /** Default image URL for notifications (must be a direct link to a JPG, PNG, or GIF image; null or "" leaves the field empty) */
  imageUrl?: string | null;
  /** Default URL to open when notification is tapped (null or "" leaves the field empty) */
  linkUrl?: string | null;
  /** Geofence configuration (for geofence trigger type) */
  geofence?: any;
  /** Who can trigger this vybit (defaults to "owner_subs") */
  sendPermissions?: 'owner_subs' | 'subs_owner' | 'subs_group';
  /** How a sender's own payload becomes this vybit's notification (Pro, Team and Business plans) */
  webhookMapping?: WebhookMapping | null;
}

/**
 * Parameters for updating a vybit
 */
export interface VybitUpdateParams {
  /** Vybit display name */
  name?: string;
  /** Detailed vybit description (null or "" clears the field) */
  description?: string | null;
  /** Key of the sound to play */
  soundKey?: string;
  /** Vybit status (on = active, off = disabled) */
  status?: 'on' | 'off';
  /** How this vybit is triggered */
  triggerType?: 'webhook' | 'schedule' | 'geofence' | 'integration' | 'reminders';
  /** Configuration specific to the trigger type */
  triggerSettings?: any;
  /** Vybit visibility and access control */
  access?: 'public' | 'private' | 'unlisted';
  /** Default message displayed with notifications (max 1024 characters; null or "" clears the field) */
  message?: string | null;
  /** Default plain-text log saved with each notification (max 10,000 characters; null or "" clears the field) */
  log?: string | null;
  /** Default image URL for notifications (must be a direct link to a JPG, PNG, or GIF image; null or "" clears the field) */
  imageUrl?: string | null;
  /** Default URL to open when notification is tapped (null or "" clears the field) */
  linkUrl?: string | null;
  /** Geofence configuration (for geofence trigger type) */
  geofence?: any;
  /** Who can trigger this vybit */
  sendPermissions?: 'owner_subs' | 'subs_owner' | 'subs_group';
  /** Replaces the saved webhook mapping whole; null removes it (Pro, Team and Business plans) */
  webhookMapping?: WebhookMapping | null;
}

/**
 * Parameters for triggering a vybit notification
 */
export interface VybitTriggerParams {
  /** Custom notification message */
  message?: string;
  /** Custom image URL (must be a direct link to a JPG, PNG, or GIF image) */
  imageUrl?: string;
  /** Custom link URL */
  linkUrl?: string;
  /** Log saved with this notification, replacing the vybit's default log (over 10,000 characters is truncated) */
  log?: string;
  /** If true, the vybit is automatically disabled (status set to "off") after this trigger fires */
  runOnce?: boolean;
}

/**
 * Response from triggering a vybit
 */
/**
 * Why a send was received but not sent (result 0). When both limits are reached, monthly_limit is reported.
 */
export type NotSentReason = 'monthly_limit' | 'daily_limit' | 'vybit_off';

export interface VybitTriggerResponse {
  /** Result code (1 = sent, 0 = received but not sent) */
  result: number;
  /** Primary log key for the triggered notification (when result is 1) */
  plk?: string;
  /** Why the notification was not sent (when result is 0) */
  reason?: NotSentReason;
  /** Human-readable explanation when the notification was not sent */
  warn?: string;
}

// ==================== Subscriptions (Follows) ====================

/**
 * Vybit subscription (follow) information
 */
export interface VybitFollow {
  /** Unique vybit follow identifier */
  followingKey: string;
  /** Name of the vybit being followed */
  vybName: string;
  /** Description of the vybit */
  description?: string;
  /** Sound key for this vybit */
  soundKey?: string | null;
  /** Type of sound file */
  soundType?: string | null;
  /** Name of the vybit owner */
  ownerName?: string | null;
  /** Follow status */
  status?: string;
  /** Access status for this subscription */
  accessStatus?: string;
  /** Subscription key used to create this follow */
  subscriptionKey?: string;
  /** Access level of the vybit */
  access?: 'public' | 'private' | 'unlisted';
  /** Geofence configuration of the followed vybit (null unless it is a geofence vybit) */
  geofence?: any | null;
  /** Default message for this vybit */
  message?: string | null;
  /** Default image URL (must be a direct link to a JPG, PNG, or GIF image) */
  imageUrl?: string | null;
  /** Default link URL */
  linkUrl?: string | null;
  /** Send permissions for this vybit */
  sendPermissions?: 'owner_subs' | 'subs_owner' | 'subs_group';
  /** When the subscription was created */
  createdAt?: string;
  /** When the subscription was last updated */
  updatedAt?: string;
}

/**
 * Response from subscribing to a vybit
 */
export interface VybitFollowCreateResponse {
  /** Result code (1 = success) */
  result: number;
  /** "subscribed", "invitation", or "already subscribed" */
  message: string;
  /** Key of the subscription following record */
  followingKey?: string;
  /** Same value as followingKey (retained for backward compatibility) */
  key?: string;
  /** Key of the log entry recording the subscription (omitted when already subscribed) */
  logKey?: string;
}

/**
 * Parameters for creating a vybit follow
 */
export interface VybitFollowCreateParams {
  /** The subscription key of the vybit to follow */
  subscriptionKey: string;
}

/**
 * Parameters for updating a vybit follow
 */
export interface VybitFollowUpdateParams {
  /** Subscription status */
  status?: 'on' | 'off';
  /** Access status (only applicable when current status is 'invited') */
  accessStatus?: 'granted' | 'declined';
  /** Custom notification message (only if subscribers can send notifications; null or "" clears the field) */
  message?: string | null;
  /** Custom image URL (must be a direct link to a JPG, PNG, or GIF image, only if subscribers can send notifications; null or "" clears the field) */
  imageUrl?: string | null;
  /** Custom link URL (only if subscribers can send notifications; null or "" clears the field) */
  linkUrl?: string | null;
}

/**
 * Public vybit information for discovery
 */
export interface PublicVybit {
  /** Unique subscription key for this public vybit */
  key: string;
  /** Vybit display name */
  name: string;
  /** Detailed vybit description */
  description?: string;
  /** Key of the sound to play */
  soundKey: string;
  /** Type of sound file */
  soundType?: string;
  /** Default image URL for notifications (must be a direct link to a JPG, PNG, or GIF image) */
  imageUrl?: string | null;
  /** Default URL to open when notification is tapped */
  linkUrl?: string | null;
  /** Name of the vybit owner */
  ownerName: string;
  /** Whether the authenticated user is currently following this vybit */
  following: boolean;
  /** Access level; subscribing to a `private` vybit needs an invitation or org membership */
  access?: 'public' | 'private' | 'unlisted';
  /** When the vybit was created */
  createdAt?: string;
  /** When the vybit was last updated */
  updatedAt?: string;
}

/**
 * Parameters for subscriber send notifications
 */
export interface SubscriberSendParams {
  /** Notification message to send */
  message?: string;
  /** Custom image URL (must be a direct link to a JPG, PNG, or GIF image) */
  imageUrl?: string;
  /** Custom link URL */
  linkUrl?: string;
}

/**
 * Response from subscriber send operations
 */
export interface SubscriberSendResponse {
  /** Result code (1 = sent, 0 = received but not sent) */
  result: number;
  /** Primary log key for the triggered notification (when result is 1) */
  plk?: string;
  /** Why the notification was not sent (when result is 0) */
  reason?: NotSentReason;
  /** Human-readable explanation when the notification was not sent */
  warn?: string;
}

// ==================== Sounds ====================

/**
 * Sound information
 */
export interface Sound {
  /** Unique sound identifier */
  key: string;
  /** Sound name */
  name: string;
  /** Sound description */
  description?: string;
  /** Audio file type */
  type: string;
  /** Sound status */
  status: string;
  /** URL to play/download the sound via Vybit proxy */
  proxyUrl: string;
  /** Key of first vybit using this sound (null if unused) */
  vybitKey?: string | null;
  /** Additional metadata about the sound */
  meta?: any;
  /** When the sound was created */
  createdAt?: string;
  /** When the sound was last updated */
  updatedAt?: string;
}

// ==================== Logs ====================

/**
 * Notification log entry
 */
export interface Log {
  /** Unique log entry identifier */
  key: string;
  /** Key of the vybit that was triggered (null if the user doesn't own the vybit) */
  vybKey?: string | null;
  /** Name of the vybit (omitted when the log has no associated vybit name) */
  vybName?: string;
  /** Description of the vybit (omitted when not recorded on the log) */
  vybDescription?: string;
  /** Name of the user who owns/received the notification (omitted when not recorded on the log) */
  ownerName?: string;
  /** Name of the user who sent/triggered the notification (falls back to ownerName, null if neither is known) */
  senderName: string | null;
  /** Notification message */
  notification?: string | null;
  /** Custom image URL (must be a direct link to a JPG, PNG, or GIF image) */
  imageUrl?: string | null;
  /** Custom link URL */
  linkUrl?: string | null;
  /** Sound key used */
  soundKey?: string | null;
  /** Vybit follow key (null if owner-triggered) */
  vybfollowKey?: string | null;
  /** Custom log message */
  log?: string | null;
  /** When the log entry was created */
  createdAt?: string;
}

// ==================== Peeps ====================

/**
 * Peep (subscriber) information
 */
export interface Peep {
  /** Unique peep identifier */
  key: string;
  /** Key of the vybit being shared */
  vybKey: string;
  /** Peep name */
  name?: string;
  /** Subscription notification status */
  status?: 'on' | 'off';
  /** Custom sound key override */
  soundKey?: string | null;
  /** Access status */
  accessStatus?: 'denied' | 'public' | 'invited' | 'granted';
  /** Custom notification message */
  message?: string | null;
  /** Custom image URL (must be a direct link to a JPG, PNG, or GIF image) */
  imageUrl?: string | null;
  /** Custom link URL */
  linkUrl?: string | null;
  /** When the peep was created */
  createdAt?: string;
  /** When the peep was last updated */
  updatedAt?: string;
}

/**
 * Parameters for creating a peep invitation
 */
export interface PeepCreateParams {
  /** Email address of the user to invite */
  email: string;
}

// ==================== Reminders ====================

/**
 * A one-off scheduled reminder on a vybit
 */
export interface Reminder {
  /** Unique reminder identifier (12-char hex) */
  id: string;
  /** Cron expression for when the reminder fires */
  cron: string;
  /** IANA timezone identifier */
  timeZone: string;
  /** Year for the reminder (defaults to current year). Used for one-time reminders — expired reminders are automatically garbage-collected. */
  year?: number;
  /** Notification message */
  message?: string | null;
  /** Image URL for the notification (must be a direct link to a JPG, PNG, or GIF image) */
  imageUrl?: string | null;
  /** Link URL for the notification */
  linkUrl?: string | null;
  /** Log content for the notification */
  log?: string | null;
}

/**
 * Parameters for creating a reminder
 */
export interface ReminderCreateParams {
  /** Cron expression for when the reminder should fire (5 fields: minute hour day month dayOfWeek) */
  cron: string;
  /** IANA timezone identifier (defaults to UTC) */
  timeZone?: string;
  /** Year for the reminder (defaults to current year). Used for one-time reminders. */
  year?: number;
  /** Notification message (max 1024 characters) */
  message?: string | null;
  /** Image URL for the notification (must be a direct link to a JPG, PNG, or GIF image, max 512 characters) */
  imageUrl?: string | null;
  /** Link URL for the notification (max 512 characters, must be a valid URL) */
  linkUrl?: string | null;
  /** Log content for the notification (max 10,000 characters) */
  log?: string | null;
}

/**
 * Parameters for updating a reminder
 */
export interface ReminderUpdateParams {
  /** Updated cron expression (5 fields: minute hour day month dayOfWeek) */
  cron?: string;
  /** Updated IANA timezone */
  timeZone?: string;
  /** Updated notification message (max 1024 characters) */
  message?: string | null;
  /** Updated image URL (must be a direct link to a JPG, PNG, or GIF image, max 512 characters) */
  imageUrl?: string | null;
  /** Updated link URL (max 512 characters, must be a valid URL) */
  linkUrl?: string | null;
  /** Updated log content (max 10,000 characters) */
  log?: string | null;
}

/**
 * Response from creating or updating a reminder
 */
export interface ReminderResponse {
  /** Result code (1 = success) */
  result: number;
  /** The created or updated reminder */
  reminder: Reminder;
}

/**
 * Response from listing reminders
 */
export interface RemindersListResponse {
  /** Result code (1 = success) */
  result: number;
  /** Array of reminders */
  reminders: Reminder[];
}

// ==================== Webhook Mapping ====================

/** The notification fields a webhook mapping can set, each as a template */
export interface WebhookMappingFields {
  message?: string;
  title?: string;
  linkUrl?: string;
  imageUrl?: string;
  log?: string;
}

/** One condition of a webhook mapping's filter; all conditions must hold for the vybit to ring */
export interface WebhookMappingCondition {
  /** Path to the value, as in a template placeholder without the braces */
  path: string;
  op: 'eq' | 'ne' | 'in' | 'gt' | 'gte' | 'lt' | 'lte' | 'exists' | 'contains';
  /** What to compare with; a list for `in`, true or false for `exists` */
  value?: string | number | boolean | null | Array<string | number | boolean | null>;
}

/**
 * A webhook mapping as it is sent: how a sender's own payload becomes a vybit's notification.
 * Pass `{ preset }` alone to copy a preset, or `fields` and an optional `filter`.
 */
export interface WebhookMapping {
  /** A preset id from listWebhookPresets(), copied when no fields and no filter are passed */
  preset?: string;
  /** false keeps the mapping saved without using it (defaults to true) */
  enabled?: boolean;
  fields?: WebhookMappingFields;
  filter?: WebhookMappingCondition[];
}

/** A webhook mapping as a vybit read returns it */
export interface StoredWebhookMapping extends WebhookMapping {
  /** Format version of the mapping */
  version?: number;
  /** An open capture window, when there is one */
  capture?: { until: string };
}

/** A ready-made webhook mapping for one sender */
export interface WebhookPreset {
  id: string;
  /** Goes up when the preset changes; a saved mapping is a copy and is not changed */
  version: number;
  name: string;
  sender: string;
  description: string;
  /** What to set up on the sender's side */
  setup: string;
  fields: WebhookMappingFields;
  filter: WebhookMappingCondition[];
}

export interface WebhookPresetsResponse {
  result: number;
  presets: WebhookPreset[];
}

export interface WebhookCaptureStartParams {
  /** How long to capture, from 1 to 1440 minutes (default: 15) */
  minutes?: number;
}

export interface WebhookCaptureStartResponse {
  result: number;
  capture: { until: string };
}

export interface WebhookCaptureStopResponse {
  result: number;
}

/**
 * The latest request a vybit's trigger URL received while capture was on. Third-party data:
 * it may hold personal data. Credentials and signatures are never kept.
 */
export interface WebhookSample {
  receivedAt: string | null;
  contentType: string | null;
  /** Request headers, names in lower case */
  headers: Record<string, string | string[]>;
  query: Record<string, unknown>;
  /** The parsed body, usually a JSON object; null when the request had none */
  body: unknown;
  /** True when the body was over 64 KB and was stored cut down */
  truncated: boolean;
}

export interface WebhookSampleResponse {
  result: number;
  sample: WebhookSample;
  /** Id of the preset this sample looks like; null when it matches none */
  suggestedPreset: string | null;
  capture: { active: boolean; until: string | null };
}

export interface WebhookMappingTestParams {
  /** The mapping to test; leave it out to test the vybit's saved mapping */
  mapping?: WebhookMapping;
  /** The payload to render against; leave it out to use the vybit's captured sample */
  body?: unknown;
  /** Request headers to go with body; used only when body is passed */
  headers?: Record<string, string>;
  /** Query string values to go with body; used only when body is passed */
  query?: Record<string, unknown>;
}

/** A dry run: nothing is sent, counted, logged or saved */
export interface WebhookMappingTestResponse {
  result: number;
  /** Whether the filter would let the event ring */
  filter: { pass: boolean };
  /** The notification fields the mapping sets, as they would be sent */
  fields: { [K in keyof WebhookMappingFields]?: string | null };
  /** One entry for each field that could not be rendered */
  warnings: string[];
  source: { mapping: 'request' | 'saved'; body: 'request' | 'sample' };
}

// ==================== Common Responses ====================

/**
 * Standard error response
 */
export interface ErrorResponse {
  /** Error code or type */
  error: string;
  /** Human-readable error description */
  message?: string;
  /** Result code (0 = error) */
  result?: number;
}

/**
 * Delete operation response
 */
export interface DeleteResponse {
  /** Result code (1 = success) */
  result: number;
  /** True when the resource was deleted */
  success?: boolean;
  /** Human-readable confirmation message */
  message?: string;
}
