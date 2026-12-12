import type {
	IExecuteSingleFunctions,
	IN8nHttpFullResponse,
	INodeExecutionData,
	INodePropertyOptions,
} from 'n8n-workflow';
import { WAHAv202502 } from '../v202502/WAHAv202502';

const input = {
	json: { session: 'default', payload: { from: '123@c.us' } },
	binary: { attachment: { data: 'YQ==', mimeType: 'text/plain' } },
	pairedItem: { item: 0 },
};
const context: Partial<IExecuteSingleFunctions> = {
	getInputData: () => input,
	getItemIndex: () => 3,
};

const chatting = new WAHAv202502().description.properties.find(
	(property) => property.name === 'operation' && property.displayOptions?.show?.resource?.includes('Chatting'),
);
const startTyping = (chatting?.options as INodePropertyOptions[]).find(
	(option) => option.value === 'Start Typing',
);
const action = startTyping?.routing?.output?.postReceive?.[0];

function handle(body: IN8nHttpFullResponse['body']) {
	if (typeof action !== 'function') throw new Error('Missing Start Typing response handler');
	// The declarative router wraps the raw body in a single item before running postReceive.
	return action.call(context as IExecuteSingleFunctions, [{ json: body } as INodeExecutionData], {
		body, statusCode: 201, headers: {},
	});
}

test.each(['', null])('empty response %p passes through the current input', async (body) => {
	expect(await handle(body)).toEqual([{ ...input, pairedItem: { item: 3 } }]);
	expect(input.pairedItem).toEqual({ item: 0 });
});

test('keeps a nonempty response object and its item link', async () => {
	const body = { ids: ['abc'] };
	expect(await handle(body)).toEqual([{ json: body, pairedItem: { item: 3 } }]);
});

test('preserves one output per array element', async () => {
	const body = [{ id: 1 }, { id: 2 }];
	expect(await handle(body)).toEqual(body.map((json) => ({ json, pairedItem: { item: 3 } })));
	expect(await handle([])).toEqual([]);
});
