import * as lodash from 'lodash';

/**
 * Fields that WAHA accepts but hides from its OpenAPI spec with @ApiHideProperty(),
 * so the generated node would never show them.
 *
 * mentions: https://github.com/devlikeapro/waha/blob/core/src/structures/chatting.dto.ts
 * Implemented by the WEBJS, NOWEB and GOWS engines, including mentions: ["all"] for groups.
 */
const MENTIONS = {
	type: 'array',
	items: { type: 'string' },
	description:
		'Contacts to mention. Put the number in the text too ("@2132132130") and add it here as "2132132130@c.us". Use ["all"] to mention everyone in a group.',
	default: [],
};

const HIDDEN_FIELDS: Record<string, Record<string, any>> = {
	MessageTextRequest: { mentions: MENTIONS },
	MessageReplyRequest: { mentions: MENTIONS },
	EditMessageRequest: { mentions: MENTIONS },
	MessageImageRequest: { mentions: MENTIONS },
	MessageFileRequest: { mentions: MENTIONS },
	MessageVideoRequest: { mentions: MENTIONS },
};

export function withHiddenFields<T>(doc: T): T {
	const result: any = lodash.cloneDeep(doc);
	const schemas = result.components?.schemas ?? {};
	for (const [schemaName, fields] of Object.entries(HIDDEN_FIELDS)) {
		const schema = schemas[schemaName];
		if (!schema) {
			continue;
		}
		schema.properties = schema.properties ?? {};
		for (const [fieldName, field] of Object.entries(fields)) {
			if (!(fieldName in schema.properties)) {
				schema.properties[fieldName] = field;
			}
		}
	}
	return result;
}
