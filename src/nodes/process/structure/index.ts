import type { FigmaFrameInfo } from '../../../types/figma-types';
import type { Protocol } from '../../../types';
import { callModel } from '../../../utils/call-model';
import { logger } from '../../../utils/logger';
import { generateStructurePrompt } from './prompt';
import { extractNodePositionsHierarchical, postProcessStructure, populateComponentProps } from './utils';
import { extractJSON } from '../../../utils/parser';

/**
 * Structure node - generates component hierarchy from Figma design
 *
 * Responsibilities:
 * 1. Analyzes Figma frame structure using AI model
 * 2. Extracts component relationships and data
 * 3. Generates file paths and naming conventions
 * 4. Populates component props and states for code generation
 *
 * @param state - Current graph state
 * @returns Updated state with protocol
 */
export const generateStructure = async (figma: FigmaFrameInfo) => {
    const frames = figma.frames || figma.children;
    const imageWidth = figma.absoluteBoundingBox?.width;
    const thumbnailUrl = figma.thumbnailUrl;

    if (!frames || frames.length === 0) {
        logger.printErrorLog('No processed frames found in state');
        throw new Error('No processed frames found');
    }

    logger.printInfoLog('Starting structure analysis...');

    try {
        // Extract hierarchical position data from Figma frames
        const positions = extractNodePositionsHierarchical(frames);
        const positionsJson = JSON.stringify(positions);

        // Generate structure using AI
        const prompt = generateStructurePrompt({
            positions: positionsJson,
            width: imageWidth ? String(imageWidth) : '1440',
        });

        logger.printInfoLog('Calling AI model to generate component structure...');

        const structureResult = await callModel({
            question: prompt,
            imageUrls: thumbnailUrl,
            responseFormat: { type: 'json_object' },
            maxTokens: 20240,
        });

        // Parse AI response
        const jsonContent = extractJSON(structureResult);
        const parsedStructure = JSON.parse(jsonContent) as Protocol | Protocol[];

        // When AI returns a flat array of sections, wrap them in a root node
        let protocol: Protocol;
        if (Array.isArray(parsedStructure)) {
            if (parsedStructure.length === 1) {
                protocol = parsedStructure[0]!;
            } else {
                const rootName = figma.name || 'LandingPage';
                protocol = {
                    id: rootName,
                    data: {
                        name: rootName,
                        purpose: `Root layout composing ${parsedStructure.length} sections`,
                        elements: [],
                        layout: parsedStructure[0]?.data?.layout,
                    },
                    children: parsedStructure,
                };
            }
        } else {
            protocol = parsedStructure;
        }

        // Post-process structure: normalize names, populate elements, annotate paths
        logger.printInfoLog('Processing structure tree...');
        postProcessStructure(protocol, frames);

        // Extract component props and states for reusable components
        if (frames && protocol) {
            logger.printInfoLog('Extracting component properties and states...');
            await populateComponentProps(protocol, frames, thumbnailUrl);
        }

        logger.printSuccessLog('Component structure generated successfully');

        return protocol;
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        logger.printErrorLog(`Error generating component structure: ${errorMessage}`);
        throw new Error(`Failed to parse component structure: ${errorMessage}`);
    }
};
