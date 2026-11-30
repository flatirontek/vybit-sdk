import { WEBHOOK_NEXT_STEPS, webhookNextStep, webhookMappingSchema } from '../index';

const REFUSAL_REASONS = ['plan_required', 'org_vybit', 'trigger_type', 'no_sample', 'no_mapping', 'invalid_minutes', 'unknown_preset',
  'invalid_mapping', 'invalid_template', 'unknown_formatter', 'template_too_long', 'mapping_too_large', 'too_many_conditions', 'invalid_filter'];

describe('webhookNextStep', () => {
  test('has a step for every reason a webhook mapping call is refused with, and no other', () => {
    expect(Object.keys(WEBHOOK_NEXT_STEPS).sort()).toEqual([...REFUSAL_REASONS].sort());
  });

  test.each(['webhook_presets_list', 'webhook_capture_start', 'webhook_capture_stop', 'webhook_sample_get', 'webhook_mapping_test', 'vybit_create', 'vybit_update'])(
    'answers for %s', (toolName) => {
      expect(webhookNextStep(toolName, 'plan_required')).toMatch(/^Tell the user/);
    });

  test.each(['vybit_get', 'vybit_trigger', 'reminder_create', 'constructor', ''])('is empty for %s', (toolName) => {
    expect(webhookNextStep(toolName, 'plan_required')).toBe('');
  });

  test.each(['something_else', 'constructor', '__proto__', 'toString', '', undefined, null, 7, ['plan_required'], {}])(
    'is empty for the reason %p', (reason) => {
      expect(webhookNextStep('webhook_capture_start', reason)).toBe('');
    });
});

describe('webhookMappingSchema', () => {
  test('carries the description it is given and accepts null', () => {
    const schema = webhookMappingSchema('how to use it');
    expect(schema.description).toBe('how to use it');
    expect(schema.type).toEqual(['object', 'null']);
    expect(Object.keys(schema.properties.fields.properties)).toEqual(['message', 'title', 'linkUrl', 'imageUrl', 'log']);
    expect(schema.properties.filter.items.properties.op.enum).toEqual(['eq', 'ne', 'in', 'gt', 'gte', 'lt', 'lte', 'exists', 'contains']);
  });
});
