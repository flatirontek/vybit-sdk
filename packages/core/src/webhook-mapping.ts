/**
 * Webhook mapping: how a sender's own payload (Shopify, Stripe, Grafana, ...) becomes a vybit's
 * notification. Shared by the MCP server's tool definitions and by the hosted server, so the
 * copy an assistant reads and the advice it gets after a refused call live in one place.
 */

const PLAN_NAMES = 'Pro, Team and Business';
export const WEBHOOK_MAPPING_PLANS = `Webhook mapping is available on the ${PLAN_NAMES} plans.`;

/**
 * Copies of the limits the API enforces, for tool copy and input bounds. The API is the authority:
 * keep these in step with it. The CAPTURE_ values bound the capture window, not a saved mapping.
 */
export const WEBHOOK_MAPPING_LIMITS = {
  TEMPLATE_MAX_LENGTH: 500,
  FILTER_MAX_CONDITIONS: 10,
  MAPPING_MAX_KB: 8,
  CAPTURE_DEFAULT_MINUTES: 15,
  CAPTURE_MAX_MINUTES: 1440,
} as const;

const FILTER_OPS = ['eq', 'ne', 'in', 'gt', 'gte', 'lt', 'lte', 'exists', 'contains'] as const;

/**
 * The template syntax, spelled out once. It belongs on the dry-run tool's mapping input; the
 * save tools point there (WEBHOOK_MAPPING_POINTER) so a tool list does not carry it three times.
 */
export const WEBHOOK_MAPPING_SYNTAX =
  "A webhook mapping: how a sender's own payload becomes the notification. " +
  'Pass {"preset": "<id>"} to copy a preset from webhook_presets_list, or fields and an optional filter. ' +
  'A template mixes text with {path} placeholders that read the JSON body: dots for nesting, [n] for list items, ' +
  '["odd key"] for unusual keys, header.<name> for a request header, query.<name> for the query string; \\{ is a literal brace. ' +
  "Formatters chain with |: money:<currencyPath>, minor:<currencyPath> (the currency's smallest unit, as Stripe sends), " +
  "default:'text', truncate:N, upper, lower, count, first, join:', ', before:'x', after:'x', number:N. " +
  'Example: "Order {name}: {total_price|money:currency}". ' +
  "A field that cannot be rendered falls back to the vybit's own default. " +
  `Limits: ${WEBHOOK_MAPPING_LIMITS.TEMPLATE_MAX_LENGTH} characters a template, ` +
  `${WEBHOOK_MAPPING_LIMITS.FILTER_MAX_CONDITIONS} conditions, ${WEBHOOK_MAPPING_LIMITS.MAPPING_MAX_KB} KB in all.`;

export const WEBHOOK_MAPPING_POINTER =
  "How a sender's own payload becomes this vybit's notification, for senders that post a fixed payload of their own (Shopify, Stripe, Grafana and others). " +
  `${WEBHOOK_MAPPING_PLANS} ` +
  'Pass {"preset": "<id>"} to copy a preset from webhook_presets_list, or an object with fields and an optional filter. ' +
  'The template syntax is described on the mapping input of webhook_mapping_test: test a mapping there before saving it.';

/** The webhookMapping input of a tool, with the description that tool gives it. */
export function webhookMappingSchema(description: string) {
  return {
    type: ['object', 'null'],
    description,
    properties: {
      preset: {
        type: 'string',
        description: 'A preset id from webhook_presets_list, copied when no fields and no filter are passed',
      },
      enabled: {
        type: 'boolean',
        description: 'false keeps the mapping saved without using it (defaults to true)',
      },
      fields: {
        type: 'object',
        description: 'A template for each notification field the mapping sets',
        properties: {
          message: { type: 'string', description: 'The notification message' },
          title: { type: 'string', description: "The notification title (the vybit's name when left out)" },
          linkUrl: { type: 'string', description: 'The URL to open when the notification is tapped' },
          imageUrl: { type: 'string', description: 'A direct link to a JPG, PNG, or GIF image' },
          log: { type: 'string', description: 'The log saved with the notification' },
        },
      },
      filter: {
        type: 'array',
        description: 'Conditions that must all hold for the vybit to ring',
        items: {
          type: 'object',
          properties: {
            path: { type: 'string', description: 'Path to the value, as in a placeholder without the braces, e.g. total_price or header.x-shopify-topic' },
            op: { type: 'string', description: 'How to compare. Numeric text such as "42.00" counts as a number', enum: [...FILTER_OPS] },
            value: { type: ['string', 'number', 'boolean', 'null', 'array'], description: 'What to compare with; a list for in, true or false for exists' },
          },
          required: ['path', 'op'],
        },
      },
    },
  };
}

// ==================== Next steps ====================

const FIX_THE_MAPPING = 'Fix the mapping where the message says, then check it with webhook_mapping_test.';

/**
 * What an assistant should do next, by the reason code a webhook mapping call was refused with.
 * The API's own message says what is wrong; this says what to do about it.
 */
export const WEBHOOK_NEXT_STEPS: Readonly<Record<string, string>> = {
  plan_required: `Tell the user that webhook mapping is part of the ${PLAN_NAMES} plans and that their plan can be changed in the Vybit app. Do not retry: the vybit keeps working without a mapping.`,
  org_vybit: "This vybit is one of an organization's own channels. Use a different vybit for a webhook mapping.",
  trigger_type: 'Use a vybit whose triggerType is webhook.',
  no_sample: 'Start a capture with webhook_capture_start, ask the user to send a test event from the sender, then call webhook_sample_get again. To test without a sample, pass a body.',
  no_mapping: 'Pass a mapping to test, or save one first with vybit_update.',
  invalid_minutes: `Pass minutes as a whole number from 1 to ${WEBHOOK_MAPPING_LIMITS.CAPTURE_MAX_MINUTES}, or leave it out for ${WEBHOOK_MAPPING_LIMITS.CAPTURE_DEFAULT_MINUTES} minutes.`,
  unknown_preset: 'Call webhook_presets_list for the preset ids.',
  invalid_mapping: FIX_THE_MAPPING,
  invalid_template: FIX_THE_MAPPING,
  unknown_formatter: FIX_THE_MAPPING,
  template_too_long: FIX_THE_MAPPING,
  mapping_too_large: FIX_THE_MAPPING,
  too_many_conditions: FIX_THE_MAPPING,
  invalid_filter: FIX_THE_MAPPING,
};

// the tools whose refusals these are; another tool's reason code is never read as one of them
const NEXT_STEP_TOOLS: readonly string[] = [
  'webhook_presets_list',
  'webhook_capture_start',
  'webhook_capture_stop',
  'webhook_sample_get',
  'webhook_mapping_test',
  'vybit_create',
  'vybit_update',
];

/** The next step for a call toolName was refused with, or '' when it is not one of these refusals. */
export function webhookNextStep(toolName: string, reason: unknown): string {
  if (!NEXT_STEP_TOOLS.includes(toolName) || typeof reason !== 'string') return '';
  // a prototype key such as "constructor" finds a function, not a string
  const step = WEBHOOK_NEXT_STEPS[reason];
  return typeof step === 'string' ? step : '';
}
