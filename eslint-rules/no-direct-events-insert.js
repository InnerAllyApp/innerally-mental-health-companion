/**
 * ESLint rule: no-direct-events-insert
 *
 * Enforces two analytics privacy guardrails:
 *
 * 1. Forbids calling supabase.from('events') in pages/ or components/ — all
 *    event writes must go through src/lib/analytics/track.ts.
 *
 * 2. Forbids the string 'crisis_resources_viewed' — that old event name logged
 *    user identity alongside crisis access, violating docs/prd-additions.md A.7.
 *    Use trackCrisis() from @/lib/analytics/crisis instead.
 */

export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'Prevent direct Supabase events inserts and banned crisis event names',
    },
    schema: [],
    messages: {
      noDirectEventsInsert:
        "Do not call supabase.from('events') directly in components or pages. " +
        'Use track() or trackImmediate() from @/lib/analytics/track instead.',
      noCrisisResourcesViewed:
        "The event name 'crisis_resources_viewed' is banned — it linked user identity " +
        'to crisis access. Use trackCrisis() from @/lib/analytics/crisis instead.',
    },
  },

  create(context) {
    const filename = context.getFilename();
    const isComponentOrPage =
      filename.includes('/pages/') || filename.includes('/components/');

    return {
      // Rule 1: forbid supabase.from('events') in components/pages
      CallExpression(node) {
        if (!isComponentOrPage) return;
        const { callee, arguments: args } = node;
        if (
          callee.type === 'MemberExpression' &&
          callee.property.type === 'Identifier' &&
          callee.property.name === 'from' &&
          args.length > 0 &&
          args[0].type === 'Literal' &&
          args[0].value === 'events'
        ) {
          context.report({ node, messageId: 'noDirectEventsInsert' });
        }
      },

      // Rule 2: forbid the banned event name string anywhere
      Literal(node) {
        if (node.value === 'crisis_resources_viewed') {
          context.report({ node, messageId: 'noCrisisResourcesViewed' });
        }
      },
    };
  },
};
