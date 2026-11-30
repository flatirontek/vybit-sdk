import {
  getApiBaseUrl,
  VybitAPIError,
  VybitAuthError,
  VybitValidationError,
  VybitAPIConfig,
  PaginationParams,
  SearchParams,
  StatusResponse,
  Profile,
  Meter,
  Vybit,
  VybitCreateParams,
  VybitUpdateParams,
  VybitTriggerParams,
  VybitTriggerResponse,
  VybitFollow,
  VybitFollowCreateResponse,
  VybitFollowUpdateParams,
  PublicVybit,
  SubscriberSendParams,
  SubscriberSendResponse,
  Sound,
  Log,
  Peep,
  DeleteResponse,
  ReminderCreateParams,
  ReminderUpdateParams,
  ReminderResponse,
  RemindersListResponse,
  WebhookPresetsResponse,
  WebhookCaptureStartParams,
  WebhookCaptureStartResponse,
  WebhookCaptureStopResponse,
  WebhookSampleResponse,
  WebhookMappingTestParams,
  WebhookMappingTestResponse,
} from '@vybit/core';

/**
 * Vybit Developer API client
 *
 * Provides programmatic access to manage vybits, subscriptions, sounds,
 * and notification logs using the Vybit Developer API.
 *
 * @example
 * ```typescript
 * // With explicit API key
 * const client = new VybitAPIClient({
 *   apiKey: 'your-api-key-from-developer-portal'
 * });
 *
 * // With OAuth2 access token
 * const client = new VybitAPIClient({
 *   accessToken: 'your-oauth2-access-token'
 * });
 *
 * // Using VYBIT_API_KEY or VYBIT_ACCESS_TOKEN environment variable
 * const client = new VybitAPIClient();
 *
 * // Get API status
 * const status = await client.getStatus();
 *
 * // Create a vybit
 * const vybit = await client.createVybit({
 *   name: 'Server Alert',
 *   soundKey: 'sound123abc',
 *   triggerType: 'webhook'
 * });
 *
 * // List vybits with pagination
 * const vybits = await client.listVybits({ limit: 10, offset: 0 });
 * ```
 */
export class VybitAPIClient {
  private authType: 'apiKey' | 'accessToken';
  private authValue: string;
  private baseUrl: string;

  /**
   * Creates a new Vybit Developer API client
   * @param config - API configuration. Supports API key or OAuth2 access token authentication.
   *   Precedence: explicit apiKey > explicit accessToken > VYBIT_API_KEY env var > VYBIT_ACCESS_TOKEN env var
   * @throws {VybitValidationError} When no credentials are provided
   */
  constructor(config: VybitAPIConfig = {}) {
    if (config.apiKey) {
      this.authType = 'apiKey';
      this.authValue = config.apiKey;
    } else if (config.accessToken) {
      this.authType = 'accessToken';
      this.authValue = config.accessToken;
    } else if (process.env.VYBIT_API_KEY) {
      this.authType = 'apiKey';
      this.authValue = process.env.VYBIT_API_KEY;
    } else if (process.env.VYBIT_ACCESS_TOKEN) {
      this.authType = 'accessToken';
      this.authValue = process.env.VYBIT_ACCESS_TOKEN;
    } else {
      throw new VybitValidationError(
        'Authentication required. Provide apiKey or accessToken in config, or set VYBIT_API_KEY or VYBIT_ACCESS_TOKEN environment variable'
      );
    }

    this.baseUrl = config.baseUrl || getApiBaseUrl();
  }

  private async request<T = any>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const authHeader: Record<string, string> = this.authType === 'apiKey'
      ? { 'X-API-Key': this.authValue }
      : { 'Authorization': `Bearer ${this.authValue}` };
    const headers: Record<string, string> = {
      ...authHeader,
      ...( options.headers as Record<string, string>),
    };

    if (options.body && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new VybitAuthError('Invalid or missing credentials', response.status);
        }
        if (response.status === 429) {
          throw new VybitAPIError('Rate limit exceeded', response.status);
        }
        const errorData = await response.json().catch(() => ({}));

        // Handle vybit limit error specifically
        if (response.status === 403 && errorData.error === 'vybit_limit_reached') {
          throw new VybitAPIError(
            'Vybit limit reached for your tier. Delete existing vybits or upgrade your account.',
            response.status
          );
        }

        // details carries the API's own body, so a caller can read fields such as `reason`
        throw new VybitAPIError(
          errorData.message || errorData.error || `API request failed: ${response.statusText}`,
          response.status,
          errorData
        );
      }

      return await response.json();
    } catch (error) {
      if (error instanceof VybitAPIError || error instanceof VybitAuthError) {
        throw error;
      }
      throw new VybitAPIError(`Network error: ${error}`);
    }
  }

  private buildQueryParams(params?: PaginationParams | SearchParams): string {
    if (!params) return '';

    const query = new URLSearchParams();
    if (params.offset !== undefined) query.append('offset', String(params.offset));
    if (params.limit !== undefined) query.append('limit', String(params.limit));
    if ('search' in params && params.search) query.append('search', params.search);

    const queryString = query.toString();
    return queryString ? `?${queryString}` : '';
  }

  // ==================== Status & Utility ====================

  /**
   * Check API health status
   * @returns API status response
   */
  async getStatus(): Promise<StatusResponse> {
    return this.request<StatusResponse>('/status');
  }

  /**
   * Get usage metrics and tier limits
   * @returns Usage statistics and capacity limits
   */
  async getMeter(): Promise<Meter> {
    return this.request<Meter>('/meter');
  }

  // ==================== Profile ====================

  /**
   * Get user profile information
   * @returns User profile data
   */
  async getProfile(): Promise<Profile> {
    return this.request<Profile>('/profile');
  }

  // ==================== Vybits ====================

  /**
   * List vybits owned by the authenticated user
   * @param params - Pagination and search parameters
   * @returns Array of vybits
   */
  async listVybits(params?: SearchParams): Promise<Vybit[]> {
    const query = this.buildQueryParams(params);
    return this.request<Vybit[]>(`/vybits${query}`);
  }

  /**
   * Get a specific vybit by key
   * @param key - Vybit key
   * @returns Vybit details
   */
  async getVybit(key: string): Promise<Vybit> {
    return this.request<Vybit>(`/vybit/${key}`);
  }

  /**
   * Create a new vybit
   * @param params - Vybit creation parameters
   * @returns Created vybit
   */
  async createVybit(params: VybitCreateParams): Promise<Vybit> {
    return this.request<Vybit>('/vybit', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  /**
   * Update a vybit (full update)
   * @param key - Vybit key
   * @param params - Vybit update parameters
   * @returns Updated vybit
   */
  async updateVybit(key: string, params: VybitUpdateParams): Promise<Vybit> {
    return this.request<Vybit>(`/vybit/${key}`, {
      method: 'PUT',
      body: JSON.stringify(params),
    });
  }

  /**
   * Update a vybit (partial update)
   * @param key - Vybit key
   * @param params - Vybit update parameters
   * @returns Updated vybit
   */
  async patchVybit(key: string, params: VybitUpdateParams): Promise<Vybit> {
    return this.request<Vybit>(`/vybit/${key}`, {
      method: 'PATCH',
      body: JSON.stringify(params),
    });
  }

  /**
   * Delete a vybit
   * @param key - Vybit key
   * @returns Delete confirmation
   */
  async deleteVybit(key: string): Promise<DeleteResponse> {
    return this.request<DeleteResponse>(`/vybit/${key}`, {
      method: 'DELETE',
    });
  }

  /**
   * Trigger a vybit notification as the owner
   * @param key - Vybit key
   * @param params - Optional notification content to override defaults
   * @returns Trigger response with log key; result 0 with a reason (monthly_limit,
   *   daily_limit, vybit_off) when the notification was received but not sent
   *
   * @example
   * ```typescript
   * const result = await client.triggerVybit('vybit123abc', {
   *   message: 'Server maintenance complete',
   *   imageUrl: 'https://example.com/status-ok.jpg'
   * });
   * if (result.result === 1) console.log('Notification triggered, log key:', result.plk);
   * else console.log('Not sent:', result.reason, result.warn);
   * ```
   */
  async triggerVybit(key: string, params?: VybitTriggerParams): Promise<VybitTriggerResponse> {
    return this.request<VybitTriggerResponse>(`/vybit/${key}/trigger`, {
      method: 'POST',
      body: params ? JSON.stringify(params) : undefined,
    });
  }

  // ==================== Reminders ====================

  /**
   * Create a one-off scheduled reminder on a vybit
   *
   * The vybit must have triggerType='reminders'. Each reminder gets its own
   * scheduled job that fires once, sends a notification, then self-destructs.
   *
   * @param vybKey - Vybit key
   * @param params - Reminder creation parameters (cron is required)
   * @returns Created reminder
   *
   * @example
   * ```typescript
   * const result = await client.createReminder('vybit123', {
   *   cron: '30 14 20 2 *',
   *   timeZone: 'America/Denver',
   *   message: "Don't forget the meeting"
   * });
   * console.log('Reminder ID:', result.reminder.id);
   * ```
   */
  async createReminder(vybKey: string, params: ReminderCreateParams): Promise<ReminderResponse> {
    return this.request<ReminderResponse>(`/vybit/${vybKey}/reminders`, {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  /**
   * List all reminders on a vybit
   * @param vybKey - Vybit key
   * @returns Array of reminders
   */
  async listReminders(vybKey: string): Promise<RemindersListResponse> {
    return this.request<RemindersListResponse>(`/vybit/${vybKey}/reminders`);
  }

  /**
   * Update an existing reminder
   *
   * If cron or timeZone is changed, the scheduled job is automatically recreated.
   *
   * @param vybKey - Vybit key
   * @param reminderId - Reminder ID
   * @param params - Fields to update
   * @returns Updated reminder
   */
  async updateReminder(vybKey: string, reminderId: string, params: ReminderUpdateParams): Promise<ReminderResponse> {
    return this.request<ReminderResponse>(`/vybit/${vybKey}/reminders/${reminderId}`, {
      method: 'PATCH',
      body: JSON.stringify(params),
    });
  }

  /**
   * Delete a reminder and its scheduled job
   * @param vybKey - Vybit key
   * @param reminderId - Reminder ID
   * @returns Delete confirmation
   */
  async deleteReminder(vybKey: string, reminderId: string): Promise<DeleteResponse> {
    return this.request<DeleteResponse>(`/vybit/${vybKey}/reminders/${reminderId}`, {
      method: 'DELETE',
    });
  }

  // ==================== Webhook Mapping ====================

  /**
   * List the ready-made webhook mappings (presets) for senders that post a fixed payload of
   * their own, such as Shopify, Stripe, Grafana and Uptime Kuma.
   *
   * To use one, save it on a vybit: `patchVybit(key, { webhookMapping: { preset: id } })`.
   * Webhook mapping is available on the Pro, Team and Business plans.
   *
   * @returns The preset list
   */
  async listWebhookPresets(): Promise<WebhookPresetsResponse> {
    return this.request<WebhookPresetsResponse>('/webhook-presets');
  }

  /**
   * Open a capture window on a vybit: while it is open, the latest request the vybit's
   * trigger URL receives is kept as its sample. The vybit still rings as usual.
   *
   * @param vybKey - Vybit key
   * @param params - `minutes`, from 1 to 1440 (default: 15)
   * @returns When the window closes
   */
  async startWebhookCapture(vybKey: string, params: WebhookCaptureStartParams = {}): Promise<WebhookCaptureStartResponse> {
    return this.request<WebhookCaptureStartResponse>(`/vybit/${vybKey}/webhook-capture`, {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  /**
   * Close a vybit's capture window. The sample already captured stays readable until it is
   * 24 hours old, and the saved mapping is not changed. Needs no particular plan.
   *
   * @param vybKey - Vybit key
   */
  async stopWebhookCapture(vybKey: string): Promise<WebhookCaptureStopResponse> {
    return this.request<WebhookCaptureStopResponse>(`/vybit/${vybKey}/webhook-capture`, {
      method: 'DELETE',
    });
  }

  /**
   * Read the sample a vybit captured: the headers, query and parsed body of the latest
   * request its trigger URL received while capture was on.
   *
   * The sample is third-party data and can contain personal data. Throws a 404
   * (`details.reason === 'no_sample'`) when nothing was captured in the last 24 hours.
   *
   * @param vybKey - Vybit key
   * @returns The sample, the preset it looks like (if any) and the capture state
   */
  async getWebhookSample(vybKey: string): Promise<WebhookSampleResponse> {
    return this.request<WebhookSampleResponse>(`/vybit/${vybKey}/webhook-sample`);
  }

  /**
   * Dry-run a webhook mapping: render it against a payload and return the notification
   * fields it would produce. Nothing is sent, counted, logged or saved.
   *
   * @param vybKey - Vybit key
   * @param params - `mapping` (default: the saved one) and `body`, `headers`, `query`
   *   (default: the captured sample)
   *
   * @example
   * ```typescript
   * const result = await client.testWebhookMapping('vybit123', {
   *   mapping: { fields: { message: 'Order {name}: {total_price|money:currency}' } },
   *   body: { name: '#1001', total_price: '42.00', currency: 'USD' }
   * });
   * console.log(result.fields.message); // "Order #1001: $42.00 USD"
   * ```
   */
  async testWebhookMapping(vybKey: string, params: WebhookMappingTestParams = {}): Promise<WebhookMappingTestResponse> {
    return this.request<WebhookMappingTestResponse>(`/vybit/${vybKey}/webhook-mapping/test`, {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  // ==================== Subscriptions ====================

  /**
   * List public vybits available for subscription
   * @param params - Pagination and search parameters
   * @returns Array of public vybits
   */
  async listPublicVybits(params?: SearchParams): Promise<PublicVybit[]> {
    const query = this.buildQueryParams(params);
    return this.request<PublicVybit[]>(`/subscriptions/public${query}`);
  }

  /**
   * Get a public vybit by subscription key
   * @param key - Subscription key
   * @returns Public vybit details
   */
  async getPublicVybit(key: string): Promise<PublicVybit> {
    return this.request<PublicVybit>(`/subscription/${key}`);
  }

  // ==================== Vybit Subscriptions (Follows) ====================

  /**
   * List vybit subscriptions (follows)
   * @param params - Pagination and search parameters
   * @returns Array of vybit follows
   */
  async listVybitFollows(params?: SearchParams): Promise<VybitFollow[]> {
    const query = this.buildQueryParams(params);
    return this.request<VybitFollow[]>(`/subscriptions/following${query}`);
  }

  /**
   * Get a specific vybit follow by key
   * @param key - Vybit follow (following) key
   * @returns Vybit follow details
   */
  async getVybitFollow(key: string): Promise<VybitFollow> {
    return this.request<VybitFollow>(`/subscription/following/${key}`);
  }

  /**
   * Subscribe to a vybit using its subscription key
   * @param subscriptionKey - The subscription key of the vybit to subscribe to
   * @returns Subscription result: "subscribed", "invitation", or "already subscribed", with the followingKey
   */
  async createVybitFollow(subscriptionKey: string): Promise<VybitFollowCreateResponse> {
    return this.request<VybitFollowCreateResponse>(`/subscription/${subscriptionKey}`, {
      method: 'POST',
    });
  }

  /**
   * Update a vybit subscription
   * @param key - Vybit follow (following) key
   * @param params - Update parameters
   * @returns Updated vybit follow
   */
  async updateVybitFollow(
    key: string,
    params: VybitFollowUpdateParams
  ): Promise<VybitFollow> {
    return this.request<VybitFollow>(`/subscription/following/${key}`, {
      method: 'PATCH',
      body: JSON.stringify(params),
    });
  }

  /**
   * Unsubscribe from a vybit (delete follow)
   * @param key - Vybit follow (following) key
   * @returns Delete confirmation
   */
  async deleteVybitFollow(key: string): Promise<DeleteResponse> {
    return this.request<DeleteResponse>(`/subscription/following/${key}`, {
      method: 'DELETE',
    });
  }

  /**
   * Send a notification to the owner of a subscribed vybit
   *
   * Only available when the vybit's sendPermissions is set to 'subs_owner'.
   * The subscription must be active (status='on') and granted access.
   *
   * @param followingKey - Vybit following key
   * @param params - Notification content
   * @returns Send response with log key; result 0 with a reason (monthly_limit,
   *   daily_limit, vybit_off) when the notification was received but not sent
   * @throws {VybitAPIError} 403 if vybit doesn't allow subscriber-to-owner sends
   *
   * @example
   * ```typescript
   * const result = await client.sendToOwner('following123abc', {
   *   message: 'Server is back online',
   *   linkUrl: 'https://example.com/dashboard'
   * });
   * console.log('Notification sent, log key:', result.plk);
   * ```
   */
  async sendToOwner(followingKey: string, params?: SubscriberSendParams): Promise<SubscriberSendResponse> {
    return this.request<SubscriberSendResponse>(`/subscription/following/${followingKey}/send-to-owner`, {
      method: 'POST',
      body: params ? JSON.stringify(params) : undefined,
    });
  }

  /**
   * Send a notification to all subscribers of a vybit group
   *
   * Only available when the vybit's sendPermissions is set to 'subs_group'.
   * The subscription must be active (status='on') and granted access.
   *
   * @param followingKey - Vybit following key
   * @param params - Notification content
   * @returns Send response with log key; result 0 with a reason (monthly_limit,
   *   daily_limit, vybit_off) when the notification was received but not sent
   * @throws {VybitAPIError} 403 if vybit doesn't allow subscriber-to-group sends
   *
   * @example
   * ```typescript
   * const result = await client.sendToGroup('following123abc', {
   *   message: 'Emergency alert: Check the group chat',
   *   linkUrl: 'https://example.com/chat'
   * });
   * console.log('Notification sent to group, log key:', result.plk);
   * ```
   */
  async sendToGroup(followingKey: string, params?: SubscriberSendParams): Promise<SubscriberSendResponse> {
    return this.request<SubscriberSendResponse>(`/subscription/following/${followingKey}/send-to-group`, {
      method: 'POST',
      body: params ? JSON.stringify(params) : undefined,
    });
  }

  // ==================== Sounds ====================

  /**
   * Search for sounds
   * @param params - Pagination and search parameters
   * @returns Array of sounds
   */
  async searchSounds(params?: SearchParams): Promise<Sound[]> {
    const query = this.buildQueryParams(params);
    return this.request<Sound[]>(`/sounds${query}`);
  }

  /**
   * Get a specific sound by key
   * @param key - Sound key
   * @returns Sound details
   */
  async getSound(key: string): Promise<Sound> {
    return this.request<Sound>(`/sound/${key}`);
  }

  /**
   * Get the playback URL for a sound
   * @param key - Sound key
   * @returns Full URL to play/download the sound
   */
  getSoundPlayUrl(key: string): string {
    return `${this.baseUrl}/sound/${key}/play`;
  }

  // ==================== Logs ====================

  /**
   * List all notification logs for the authenticated user
   * @param params - Pagination and search parameters
   * @returns Array of logs
   */
  async listLogs(params?: SearchParams): Promise<Log[]> {
    const query = this.buildQueryParams(params);
    return this.request<Log[]>(`/logs${query}`);
  }

  /**
   * Get a specific log entry by key
   * @param logKey - Log entry key
   * @returns Log entry details
   */
  async getLog(logKey: string): Promise<Log> {
    return this.request<Log>(`/log/${logKey}`);
  }

  /**
   * List logs for a specific owned vybit
   * @param vybKey - Vybit key
   * @param params - Pagination and search parameters
   * @returns Array of logs for the vybit
   */
  async listVybitLogs(vybKey: string, params?: SearchParams): Promise<Log[]> {
    const query = this.buildQueryParams(params);
    return this.request<Log[]>(`/logs/vybit/${vybKey}${query}`);
  }

  /**
   * List logs for a specific vybit subscription
   * @param followingKey - Vybit following key
   * @param params - Pagination and search parameters
   * @returns Array of logs for the subscription
   */
  async listVybitFollowLogs(followingKey: string, params?: SearchParams): Promise<Log[]> {
    const query = this.buildQueryParams(params);
    return this.request<Log[]>(`/logs/subscription/following/${followingKey}${query}`);
  }

  // ==================== Peeps ====================

  /**
   * List peeps (access invitations)
   * @param params - Pagination and search parameters
   * @returns Array of peeps
   */
  async listPeeps(params?: SearchParams): Promise<Peep[]> {
    const query = this.buildQueryParams(params);
    return this.request<Peep[]>(`/peeps${query}`);
  }

  /**
   * Get a specific peep by key
   * @param key - Peep key
   * @returns Peep details
   */
  async getPeep(key: string): Promise<Peep> {
    return this.request<Peep>(`/peep/${key}`);
  }

  /**
   * Create a peep invitation
   * @param vybitKey - The vybit key to invite the user to
   * @param email - Email address of the user to invite
   * @returns Created peep response
   */
  async createPeep(vybitKey: string, email: string): Promise<any> {
    return this.request<any>(`/peep/${vybitKey}`, {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  /**
   * Remove a peep invitation
   * @param key - Peep key
   * @returns Delete confirmation
   */
  async deletePeep(key: string): Promise<DeleteResponse> {
    return this.request<DeleteResponse>(`/peep/${key}`, {
      method: 'DELETE',
    });
  }

  /**
   * List peeps for a specific vybit
   * @param vybitKey - Vybit key
   * @param params - Pagination and search parameters
   * @returns Array of peeps for the vybit
   */
  async listVybitPeeps(vybitKey: string, params?: SearchParams): Promise<Peep[]> {
    const query = this.buildQueryParams(params);
    return this.request<Peep[]>(`/peeps/${vybitKey}${query}`);
  }
}
