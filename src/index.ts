import type { GravityDockAPI } from '@gravitydock/types';
import { PresentationThemeSections } from './themes';
import { ParseMarkdownSlideNode } from './nodes/ParseMarkdownSlideNode';
import { TitleSlideNode } from './nodes/TitleSlideNode';
import { SectionSlideNode } from './nodes/SectionSlideNode';
import { ContentSlideNode } from './nodes/ContentSlideNode';
import { TwoColumnSlideNode } from './nodes/TwoColumnSlideNode';
import { MediaSlideNode } from './nodes/MediaSlideNode';
import { GridSlideNode } from './nodes/GridSlideNode';
import { MetricsSlideNode } from './nodes/MetricsSlideNode';
import { QuoteSlideNode } from './nodes/QuoteSlideNode';
import { TocSlideNode } from './nodes/TocSlideNode';
import { CombineSlidesNode } from './nodes/CombineSlidesNode';
import { InterleaveSlidesNode } from './nodes/InterleaveSlidesNode';
import { PresentationRenderNode } from './nodes/PresentationRenderNode';

declare const gravityDock: GravityDockAPI;

const nodes = [
    new ParseMarkdownSlideNode(),
    new TitleSlideNode(),
    new SectionSlideNode(),
    new ContentSlideNode(),
    new TwoColumnSlideNode(),
    new MediaSlideNode(),
    new GridSlideNode(),
    new MetricsSlideNode(),
    new QuoteSlideNode(),
    new TocSlideNode(),
    new CombineSlidesNode(),
    new InterleaveSlidesNode(),
    new PresentationRenderNode()
];

const serializableNodes = nodes.map(n => ({
    typeId: n.typeId,
    displayName: n.displayName,
    category: n.category,
    nodeInterface: n.nodeInterface,
    visible: n.visible,
    inputs: n.inputs,
    outputs: n.outputs,
    properties: n.properties,
    dynamicInputs: n.dynamicInputs,
    dynamicOutputs: n.dynamicOutputs
}));

gravityDock.registerThemeSections(PresentationThemeSections);
gravityDock.registerNodes(serializableNodes);

gravityDock.onEvaluateNode(async ({ typeId, inputs, properties }: any) => {
    const node = nodes.find(n => n.typeId === typeId);
    if (!node) {
        throw new Error(`Unknown node type: ${typeId}`);
    }
    return await node.evaluate(inputs, properties);
});
