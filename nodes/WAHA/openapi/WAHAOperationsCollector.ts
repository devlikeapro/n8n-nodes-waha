import { OpenAPIV3 } from 'openapi-types';
import { IExecuteSingleFunctions, IN8nHttpFullResponse, INodeExecutionData, INodeProperties } from 'n8n-workflow';
import { OperationsCollector, OperationContext } from '@devlikeapro/n8n-openapi-node';

async function handleActionResponse(
	this: IExecuteSingleFunctions,
	items: INodeExecutionData[],
	response: IN8nHttpFullResponse,
): Promise<INodeExecutionData[]> {
	const pairedItem = { item: this.getItemIndex() };
	if (response.body === '' || response.body == null) {
		return [{ ...this.getInputData(), pairedItem }];
	}

	// n8n delegates array splitting to the postReceive hook when one is present.
	return items.flatMap((item) =>
		Array.isArray(item.json)
			? item.json.map((json) => ({ json, pairedItem }))
			: [{ ...item, pairedItem }],
	);
}

function sessionFirst(a: any, b: any) {
	if (a.name === 'session') {
		return -1;
	}
	if (b.name === 'session') {
		return 1;
	}
	return 0;
}

export class WAHAOperationsCollector extends OperationsCollector {
	protected parseOperation(operation: OpenAPIV3.OperationObject, context: OperationContext) {
		const result = super.parseOperation(operation, context);
		if (['post', 'put', 'patch', 'delete'].includes(context.method)) {
			Object.assign(result.option.routing, { output: { postReceive: [handleActionResponse] } });
		}
		return result;
	}

	// @ts-ignore
	parseFields(operation: OpenAPIV3.OperationObject, context: OperationContext): INodeProperties[] {
		const fields = super.parseFields(operation, context);
		fields.sort(sessionFirst);
		// @ts-ignore
		return fields;
	}
}
