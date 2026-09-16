import type { INodeTypeBaseDescription, IVersionedNodeType } from 'n8n-workflow';
import { VersionedNodeType } from 'n8n-workflow';
import { WAHAv202409 } from './v202409/WAHAv202409';
import {BASE_DESCRIPTION} from "./base/node";
import {WAHAv202502} from "./v202502/WAHAv202502";
import {WAHAv202608} from "./v202608/WAHAv202608";

export class WAHA extends VersionedNodeType {
	constructor() {
		const baseDescription: INodeTypeBaseDescription = {
			...BASE_DESCRIPTION,
			defaultVersion: 202608,
		};

		const nodeVersions: IVersionedNodeType['nodeVersions'] = {
			202608: new WAHAv202608(),
			202502: new WAHAv202502(),
			202409: new WAHAv202409(),
		};

		super(nodeVersions, baseDescription);
	}
}
