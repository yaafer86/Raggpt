import React, { JSX, memo } from "react";
import {
  ChatPacket,
<<<<<<< HEAD
  Packet,
  PacketType,
  ReasoningPacket,
  StopReason,
=======
  CODE_INTERPRETER_TOOL_TYPES,
  ImageGenerationToolPacket,
  Packet,
  PacketType,
  ReasoningPacket,
  SearchToolStart,
  StopReason,
  ToolCallArgumentDelta,
>>>>>>> origin/main
} from "../../services/streamingModels";
import {
  FullChatState,
  MessageRenderer,
  RenderType,
  RendererResult,
  RendererOutput,
} from "./interfaces";
import { MessageTextRenderer } from "./renderers/MessageTextRenderer";
import { ImageToolRenderer } from "./renderers/ImageToolRenderer";
import { PythonToolRenderer } from "./timeline/renderers/code/PythonToolRenderer";
import { ReasoningRenderer } from "./timeline/renderers/reasoning/ReasoningRenderer";
import CustomToolRenderer from "./renderers/CustomToolRenderer";
<<<<<<< HEAD
import { FetchToolRenderer } from "./timeline/renderers/fetch/FetchToolRenderer";
=======
import { FileReaderToolRenderer } from "./timeline/renderers/filereader/FileReaderToolRenderer";
import { FetchToolRenderer } from "./timeline/renderers/fetch/FetchToolRenderer";
import { MemoryToolRenderer } from "./timeline/renderers/memory/MemoryToolRenderer";
>>>>>>> origin/main
import { DeepResearchPlanRenderer } from "./timeline/renderers/deepresearch/DeepResearchPlanRenderer";
import { ResearchAgentRenderer } from "./timeline/renderers/deepresearch/ResearchAgentRenderer";
import { WebSearchToolRenderer } from "./timeline/renderers/search/WebSearchToolRenderer";
import { InternalSearchToolRenderer } from "./timeline/renderers/search/InternalSearchToolRenderer";
<<<<<<< HEAD
import { SearchToolStart } from "../../services/streamingModels";

// Different types of chat packets using discriminated unions
export interface GroupedPackets {
=======

// Different types of chat packets using discriminated unions
interface GroupedPackets {
>>>>>>> origin/main
  packets: Packet[];
}

function isChatPacket(packet: Packet): packet is ChatPacket {
  return (
    packet.obj.type === PacketType.MESSAGE_START ||
    packet.obj.type === PacketType.MESSAGE_DELTA ||
    packet.obj.type === PacketType.MESSAGE_END
  );
}

function isWebSearchPacket(packet: Packet): boolean {
  if (packet.obj.type !== PacketType.SEARCH_TOOL_START) return false;
  return (packet.obj as SearchToolStart).is_internet_search === true;
}

function isInternalSearchPacket(packet: Packet): boolean {
  if (packet.obj.type !== PacketType.SEARCH_TOOL_START) return false;
  return (packet.obj as SearchToolStart).is_internet_search !== true;
}

function isImageToolPacket(packet: Packet) {
  return packet.obj.type === PacketType.IMAGE_GENERATION_TOOL_START;
}

function isPythonToolPacket(packet: Packet) {
<<<<<<< HEAD
  return packet.obj.type === PacketType.PYTHON_TOOL_START;
=======
  return (
    packet.obj.type === PacketType.PYTHON_TOOL_START ||
    (packet.obj.type === PacketType.TOOL_CALL_ARGUMENT_DELTA &&
      (packet.obj as ToolCallArgumentDelta).tool_type ===
        CODE_INTERPRETER_TOOL_TYPES.PYTHON)
  );
>>>>>>> origin/main
}

function isCustomToolPacket(packet: Packet) {
  return packet.obj.type === PacketType.CUSTOM_TOOL_START;
}

<<<<<<< HEAD
=======
function isFileReaderToolPacket(packet: Packet) {
  return packet.obj.type === PacketType.FILE_READER_START;
}

>>>>>>> origin/main
function isFetchToolPacket(packet: Packet) {
  return packet.obj.type === PacketType.FETCH_TOOL_START;
}

<<<<<<< HEAD
=======
function isMemoryToolPacket(packet: Packet) {
  return (
    packet.obj.type === PacketType.MEMORY_TOOL_START ||
    packet.obj.type === PacketType.MEMORY_TOOL_NO_ACCESS
  );
}

>>>>>>> origin/main
function isReasoningPacket(packet: Packet): packet is ReasoningPacket {
  return (
    packet.obj.type === PacketType.REASONING_START ||
    packet.obj.type === PacketType.REASONING_DELTA ||
    packet.obj.type === PacketType.SECTION_END ||
    packet.obj.type === PacketType.ERROR
  );
}

function isDeepResearchPlanPacket(packet: Packet) {
  return (
    packet.obj.type === PacketType.DEEP_RESEARCH_PLAN_START ||
    packet.obj.type === PacketType.DEEP_RESEARCH_PLAN_DELTA
  );
}

function isResearchAgentPacket(packet: Packet) {
  // Check for any packet type that indicates a research agent group
  return (
    packet.obj.type === PacketType.RESEARCH_AGENT_START ||
    packet.obj.type === PacketType.INTERMEDIATE_REPORT_START ||
    packet.obj.type === PacketType.INTERMEDIATE_REPORT_DELTA ||
    packet.obj.type === PacketType.INTERMEDIATE_REPORT_CITED_DOCS
  );
}

export function findRenderer(
  groupedPackets: GroupedPackets
): MessageRenderer<any, any> | null {
  // Check for chat messages first
  if (groupedPackets.packets.some((packet) => isChatPacket(packet))) {
    return MessageTextRenderer;
  }

  // Check for deep research packets EARLY - these have priority over other tools
  // because deep research groups may contain multiple packet types (plan + reasoning + fetch)
  if (
    groupedPackets.packets.some((packet) => isDeepResearchPlanPacket(packet))
  ) {
    return DeepResearchPlanRenderer;
  }
  if (groupedPackets.packets.some((packet) => isResearchAgentPacket(packet))) {
    return ResearchAgentRenderer;
  }

  // Standard tool checks
  if (groupedPackets.packets.some((packet) => isWebSearchPacket(packet))) {
    return WebSearchToolRenderer;
  }
  if (groupedPackets.packets.some((packet) => isInternalSearchPacket(packet))) {
    return InternalSearchToolRenderer;
  }
  if (groupedPackets.packets.some((packet) => isImageToolPacket(packet))) {
    return ImageToolRenderer;
  }
  if (groupedPackets.packets.some((packet) => isPythonToolPacket(packet))) {
    return PythonToolRenderer;
  }
<<<<<<< HEAD
=======
  if (groupedPackets.packets.some((packet) => isFileReaderToolPacket(packet))) {
    return FileReaderToolRenderer;
  }
>>>>>>> origin/main
  if (groupedPackets.packets.some((packet) => isCustomToolPacket(packet))) {
    return CustomToolRenderer;
  }
  if (groupedPackets.packets.some((packet) => isFetchToolPacket(packet))) {
    return FetchToolRenderer;
  }
<<<<<<< HEAD
=======
  if (groupedPackets.packets.some((packet) => isMemoryToolPacket(packet))) {
    return MemoryToolRenderer;
  }
>>>>>>> origin/main
  if (groupedPackets.packets.some((packet) => isReasoningPacket(packet))) {
    return ReasoningRenderer;
  }
  return null;
}

<<<<<<< HEAD
// Props interface for RendererComponent
interface RendererComponentProps {
  packets: Packet[];
  chatState: FullChatState;
=======
// Handles display groups containing both chat text and image generation packets
function MixedContentHandler({
  chatPackets,
  imagePackets,
  chatState,
  messageNodeId,
  hasTimelineThinking,
  onComplete,
  animate,
  stopPacketSeen,
  stopReason,
  children,
}: {
  chatPackets: Packet[];
  imagePackets: Packet[];
  chatState: FullChatState;
  messageNodeId?: number;
  hasTimelineThinking?: boolean;
  onComplete: () => void;
  animate: boolean;
  stopPacketSeen: boolean;
  stopReason?: StopReason;
  children: (result: RendererOutput) => JSX.Element;
}) {
  return (
    <MessageTextRenderer
      packets={chatPackets as ChatPacket[]}
      state={chatState}
      messageNodeId={messageNodeId}
      hasTimelineThinking={hasTimelineThinking}
      onComplete={() => {}}
      animate={animate}
      renderType={RenderType.FULL}
      stopPacketSeen={stopPacketSeen}
      stopReason={stopReason}
    >
      {(textResults) => (
        <ImageToolRenderer
          packets={imagePackets as ImageGenerationToolPacket[]}
          state={chatState}
          onComplete={onComplete}
          animate={animate}
          renderType={RenderType.FULL}
          stopPacketSeen={stopPacketSeen}
          stopReason={stopReason}
        >
          {(imageResults) => children([...textResults, ...imageResults])}
        </ImageToolRenderer>
      )}
    </MessageTextRenderer>
  );
}

// Props interface for RendererComponent
interface RendererComponentProps {
  packets: Packet[];
  chatState: FullChatState;
  messageNodeId?: number;
  hasTimelineThinking?: boolean;
>>>>>>> origin/main
  onComplete: () => void;
  animate: boolean;
  stopPacketSeen: boolean;
  stopReason?: StopReason;
<<<<<<< HEAD
  useShortRenderer?: boolean;
=======
>>>>>>> origin/main
  children: (result: RendererOutput) => JSX.Element;
}

// Custom comparison to prevent unnecessary re-renders
function areRendererPropsEqual(
  prev: RendererComponentProps,
  next: RendererComponentProps
): boolean {
  return (
<<<<<<< HEAD
    prev.packets.length === next.packets.length &&
    prev.stopPacketSeen === next.stopPacketSeen &&
    prev.stopReason === next.stopReason &&
    prev.animate === next.animate &&
    prev.useShortRenderer === next.useShortRenderer &&
    prev.chatState.assistant?.id === next.chatState.assistant?.id
=======
    prev.packets === next.packets &&
    prev.stopPacketSeen === next.stopPacketSeen &&
    prev.stopReason === next.stopReason &&
    prev.animate === next.animate &&
    prev.chatState.agent?.id === next.chatState.agent?.id &&
    prev.messageNodeId === next.messageNodeId
>>>>>>> origin/main
    // Skip: onComplete, children (function refs), chatState (memoized upstream)
  );
}

// React component wrapper that directly uses renderer components
export const RendererComponent = memo(function RendererComponent({
  packets,
  chatState,
<<<<<<< HEAD
=======
  messageNodeId,
  hasTimelineThinking,
>>>>>>> origin/main
  onComplete,
  animate,
  stopPacketSeen,
  stopReason,
<<<<<<< HEAD
  useShortRenderer = false,
  children,
}: RendererComponentProps) {
  const RendererFn = findRenderer({ packets });
  const renderType = useShortRenderer ? RenderType.HIGHLIGHT : RenderType.FULL;
=======
  children,
}: RendererComponentProps) {
  // Detect mixed display groups (both chat text and image generation)
  const hasChatPackets = packets.some((p) => isChatPacket(p));
  const hasImagePackets = packets.some((p) => isImageToolPacket(p));

  if (hasChatPackets && hasImagePackets) {
    const sharedTypes = new Set<string>([
      PacketType.SECTION_END,
      PacketType.ERROR,
    ]);

    const chatPackets = packets.filter(
      (p) =>
        isChatPacket(p) ||
        p.obj.type === PacketType.CITATION_INFO ||
        sharedTypes.has(p.obj.type as string)
    );
    const imagePackets = packets.filter(
      (p) =>
        isImageToolPacket(p) ||
        p.obj.type === PacketType.IMAGE_GENERATION_TOOL_DELTA ||
        sharedTypes.has(p.obj.type as string)
    );

    return (
      <MixedContentHandler
        chatPackets={chatPackets}
        imagePackets={imagePackets}
        chatState={chatState}
        messageNodeId={messageNodeId}
        hasTimelineThinking={hasTimelineThinking}
        onComplete={onComplete}
        animate={animate}
        stopPacketSeen={stopPacketSeen}
        stopReason={stopReason}
      >
        {children}
      </MixedContentHandler>
    );
  }

  const RendererFn = findRenderer({ packets });
>>>>>>> origin/main

  if (!RendererFn) {
    return children([{ icon: null, status: null, content: <></> }]);
  }

  return (
    <RendererFn
      packets={packets as any}
      state={chatState}
<<<<<<< HEAD
      onComplete={onComplete}
      animate={animate}
      renderType={renderType}
=======
      messageNodeId={messageNodeId}
      hasTimelineThinking={hasTimelineThinking}
      onComplete={onComplete}
      animate={animate}
      renderType={RenderType.FULL}
>>>>>>> origin/main
      stopPacketSeen={stopPacketSeen}
      stopReason={stopReason}
    >
      {(results: RendererOutput) => children(results)}
    </RendererFn>
  );
}, areRendererPropsEqual);
