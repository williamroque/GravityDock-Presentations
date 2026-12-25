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
import { PosterMarkdownCellNode } from './nodes/PosterMarkdownCellNode';
import { PosterImageCellNode } from './nodes/PosterImageCellNode';
import { PosterQueryCellNode } from './nodes/PosterQueryCellNode';
import { PosterArrowCellNode } from './nodes/PosterArrowCellNode';
import { PosterRowNode } from './nodes/PosterRowNode';
import { PosterTitleRowNode } from './nodes/PosterTitleRowNode';
import { PosterSplitRowNode } from './nodes/PosterSplitRowNode';
import { PosterQueryInsightsRowNode } from './nodes/PosterQueryInsightsRowNode';
import { PosterThreeColumnRowNode } from './nodes/PosterThreeColumnRowNode';
import { PosterBannerRowNode } from './nodes/PosterBannerRowNode';
import { PosterFooterRowNode } from './nodes/PosterFooterRowNode';
import { PosterSlideNode } from './nodes/PosterSlideNode';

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
    new PresentationRenderNode(),
    new PosterMarkdownCellNode(),
    new PosterImageCellNode(),
    new PosterQueryCellNode(),
    new PosterArrowCellNode(),
    new PosterRowNode(),
    new PosterTitleRowNode(),
    new PosterSplitRowNode(),
    new PosterQueryInsightsRowNode(),
    new PosterThreeColumnRowNode(),
    new PosterBannerRowNode(),
    new PosterFooterRowNode(),
    new PosterSlideNode()
];

const serializableNodes = nodes.map(n => ({
    typeId: n.typeId,
    displayName: n.displayName,
    description: n.description,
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
