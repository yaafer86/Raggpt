<<<<<<< HEAD
=======
"use client";

>>>>>>> origin/main
import React, { RefObject, useState, useCallback, useMemo } from "react";
import { Packet, StreamingCitation } from "@/app/app/services/streamingModels";
import { FeedbackType } from "@/app/app/interfaces";
import { OnyxDocument } from "@/lib/search/interfaces";
import { TooltipGroup } from "@/components/tooltip/CustomTooltip";
import {
  useChatSessionStore,
  useDocumentSidebarVisible,
  useSelectedNodeForDocDisplay,
} from "@/app/app/stores/useChatSessionStore";
<<<<<<< HEAD
import {
  handleCopy,
  convertMarkdownTablesToTsv,
} from "@/app/app/message/copyingUtils";
=======
import { convertMarkdownTablesToTsv } from "@/app/app/message/copyingUtils";
>>>>>>> origin/main
import { getTextContent } from "@/app/app/services/packetUtils";
import { removeThinkingTokens } from "@/app/app/services/thinkingTokens";
import MessageSwitcher from "@/app/app/message/MessageSwitcher";
import SourceTag from "@/refresh-components/buttons/source-tag/SourceTag";
import { citationsToSourceInfoArray } from "@/refresh-components/buttons/source-tag/sourceTagUtils";
<<<<<<< HEAD
import IconButton from "@/refresh-components/buttons/IconButton";
import CopyIconButton from "@/refresh-components/buttons/CopyIconButton";
import LLMPopover from "@/refresh-components/popovers/LLMPopover";
import { parseLlmDescriptor } from "@/lib/llm/utils";
import { LlmDescriptor, LlmManager } from "@/lib/hooks";
import { Message } from "@/app/app/interfaces";
import { SvgThumbsDown, SvgThumbsUp } from "@opal/icons";
import { RegenerationFactory } from "./AgentMessage";
import { usePopup } from "@/components/admin/connectors/Popup";
=======
import CopyIconButton from "@/refresh-components/buttons/CopyIconButton";
import LLMPopover from "@/refresh-components/popovers/LLMPopover";
import { parseLlmDescriptor } from "@/lib/llmConfig/utils";
import { LlmManager } from "@/lib/hooks";
import { Message } from "@/app/app/interfaces";
import { SvgThumbsDown, SvgThumbsUp } from "@opal/icons";
import { RegenerationFactory } from "./AgentMessage";
>>>>>>> origin/main
import useFeedbackController from "@/hooks/useFeedbackController";
import { useCreateModal } from "@/refresh-components/contexts/ModalContext";
import FeedbackModal, {
  FeedbackModalProps,
} from "@/sections/modals/FeedbackModal";
<<<<<<< HEAD
=======
import { Button, SelectButton } from "@opal/components";
import TTSButton from "./TTSButton";
import { useVoiceMode } from "@/providers/VoiceModeProvider";
import { useVoiceStatus } from "@/hooks/useVoiceStatus";
>>>>>>> origin/main

// Wrapper component for SourceTag in toolbar to handle memoization
const SourcesTagWrapper = React.memo(function SourcesTagWrapper({
  citations,
  documentMap,
  nodeId,
  selectedMessageForDocDisplay,
  documentSidebarVisible,
  updateCurrentDocumentSidebarVisible,
  updateCurrentSelectedNodeForDocDisplay,
}: {
  citations: StreamingCitation[];
  documentMap: Map<string, OnyxDocument>;
  nodeId: number;
  selectedMessageForDocDisplay: number | null;
  documentSidebarVisible: boolean;
  updateCurrentDocumentSidebarVisible: (visible: boolean) => void;
  updateCurrentSelectedNodeForDocDisplay: (nodeId: number | null) => void;
}) {
  // Convert citations to SourceInfo array
  const sources = useMemo(
    () => citationsToSourceInfoArray(citations, documentMap),
    [citations, documentMap]
  );

  // Handle click to toggle sidebar
  const handleSourceClick = useCallback(() => {
    if (selectedMessageForDocDisplay === nodeId && documentSidebarVisible) {
      updateCurrentDocumentSidebarVisible(false);
      updateCurrentSelectedNodeForDocDisplay(null);
    } else {
      updateCurrentSelectedNodeForDocDisplay(nodeId);
      updateCurrentDocumentSidebarVisible(true);
    }
  }, [
    nodeId,
    selectedMessageForDocDisplay,
    documentSidebarVisible,
    updateCurrentDocumentSidebarVisible,
    updateCurrentSelectedNodeForDocDisplay,
  ]);

  if (sources.length === 0) return null;

  return (
    <SourceTag
<<<<<<< HEAD
=======
      variant="button"
>>>>>>> origin/main
      displayName="Sources"
      sources={sources}
      onSourceClick={handleSourceClick}
      toggleSource
    />
  );
});

export interface MessageToolbarProps {
  // Message identification
  nodeId: number;
  messageId?: number;

  // Message switching
  includeMessageSwitcher: boolean;
  currentMessageInd: number | null | undefined;
  otherMessagesCanSwitchTo?: number[];
  getPreviousMessage: () => number | undefined;
  getNextMessage: () => number | undefined;
  onMessageSelection?: (nodeId: number) => void;

  // Copy functionality
  rawPackets: Packet[];
  finalAnswerRef: RefObject<HTMLDivElement | null>;

  // Feedback
  currentFeedback?: FeedbackType | null;

  // Regeneration
  onRegenerate?: RegenerationFactory;
  parentMessage?: Message | null;
  llmManager: LlmManager | null;
  currentModelName?: string;

  // Citations
  citations: StreamingCitation[];
  documentMap: Map<string, OnyxDocument>;
}

export default function MessageToolbar({
  nodeId,
  messageId,
  includeMessageSwitcher,
  currentMessageInd,
  otherMessagesCanSwitchTo,
  getPreviousMessage,
  getNextMessage,
  onMessageSelection,
  rawPackets,
  finalAnswerRef,
  currentFeedback,
  onRegenerate,
  parentMessage,
  llmManager,
  currentModelName,
  citations,
  documentMap,
}: MessageToolbarProps) {
  // Document sidebar state - managed internally to reduce prop drilling
  const documentSidebarVisible = useDocumentSidebarVisible();
  const selectedMessageForDocDisplay = useSelectedNodeForDocDisplay();
  const updateCurrentDocumentSidebarVisible = useChatSessionStore(
    (state) => state.updateCurrentDocumentSidebarVisible
  );
  const updateCurrentSelectedNodeForDocDisplay = useChatSessionStore(
    (state) => state.updateCurrentSelectedNodeForDocDisplay
  );

<<<<<<< HEAD
  // Feedback modal state and handlers
  const { popup, setPopup } = usePopup();
  const { handleFeedbackChange } = useFeedbackController({ setPopup });
=======
  // Voice mode - hide toolbar during TTS playback for this message
  const { isTTSPlaying, activeMessageNodeId, isAwaitingAutoPlaybackStart } =
    useVoiceMode();
  const { ttsEnabled } = useVoiceStatus();
  const isTTSActiveForThisMessage =
    (isTTSPlaying || isAwaitingAutoPlaybackStart) &&
    activeMessageNodeId === nodeId;

  // Feedback modal state and handlers
  const { handleFeedbackChange } = useFeedbackController();
>>>>>>> origin/main
  const modal = useCreateModal();
  const [feedbackModalProps, setFeedbackModalProps] =
    useState<FeedbackModalProps | null>(null);

  // Helper to check if feedback button should be in transient state
  const isFeedbackTransient = useCallback(
    (feedbackType: "like" | "dislike") => {
      const hasCurrentFeedback = currentFeedback === feedbackType;
      if (!modal.isOpen) return hasCurrentFeedback;

      const isModalForThisFeedback =
        feedbackModalProps?.feedbackType === feedbackType;
      const isModalForThisMessage = feedbackModalProps?.messageId === messageId;

      return (
        hasCurrentFeedback || (isModalForThisFeedback && isModalForThisMessage)
      );
    },
    [currentFeedback, modal.isOpen, feedbackModalProps, messageId]
  );

  // Handler for feedback button clicks with toggle logic
  const handleFeedbackClick = useCallback(
    async (clickedFeedback: "like" | "dislike") => {
      if (!messageId) {
        console.error("Cannot provide feedback - message has no messageId");
        return;
      }

      // Toggle logic
      if (currentFeedback === clickedFeedback) {
        // Clicking same button - remove feedback
        await handleFeedbackChange(messageId, null);
      }

      // Clicking like (will automatically clear dislike if it was active).
<<<<<<< HEAD
      // Check if we need modal for positive feedback.
      else if (clickedFeedback === "like") {
        const predefinedOptions =
          process.env.NEXT_PUBLIC_POSITIVE_PREDEFINED_FEEDBACK_OPTIONS;
        if (predefinedOptions && predefinedOptions.trim()) {
          // Open modal for positive feedback
          setFeedbackModalProps({
            feedbackType: "like",
            messageId,
          });
          modal.toggle(true);
        } else {
          // No modal needed - just submit like (this replaces any existing feedback)
          await handleFeedbackChange(messageId, "like");
        }
=======
      // Open modal for positive feedback.
      else if (clickedFeedback === "like") {
        setFeedbackModalProps({
          feedbackType: "like",
          messageId,
        });
        modal.toggle(true);
>>>>>>> origin/main
      }

      // Clicking dislike (will automatically clear like if it was active).
      // Always open modal for dislike.
      else {
        setFeedbackModalProps({
          feedbackType: "dislike",
          messageId,
        });
        modal.toggle(true);
      }
    },
    [messageId, currentFeedback, handleFeedbackChange, modal]
  );

<<<<<<< HEAD
  return (
    <>
      {popup}

=======
  // Hide toolbar while TTS is playing for this message
  if (isTTSActiveForThisMessage) {
    return null;
  }

  return (
    <>
>>>>>>> origin/main
      <modal.Provider>
        <FeedbackModal {...feedbackModalProps!} />
      </modal.Provider>

<<<<<<< HEAD
      <div className="flex md:flex-row justify-between items-center w-full transition-transform duration-300 ease-in-out transform opacity-100">
        <TooltipGroup>
          <div className="flex items-center gap-x-0.5">
=======
      <div
        data-testid="AgentMessage/toolbar"
        className="flex md:flex-row justify-between items-center w-full transition-transform duration-300 ease-in-out transform opacity-100 pl-1"
      >
        <TooltipGroup>
          <div className="flex items-center">
>>>>>>> origin/main
            {includeMessageSwitcher && (
              <div className="-mx-1">
                <MessageSwitcher
                  currentPage={(currentMessageInd ?? 0) + 1}
                  totalPages={otherMessagesCanSwitchTo?.length || 0}
                  handlePrevious={() => {
                    const prevMessage = getPreviousMessage();
                    if (prevMessage !== undefined && onMessageSelection) {
                      onMessageSelection(prevMessage);
                    }
                  }}
                  handleNext={() => {
                    const nextMessage = getNextMessage();
                    if (nextMessage !== undefined && onMessageSelection) {
                      onMessageSelection(nextMessage);
                    }
                  }}
                />
              </div>
            )}

            <CopyIconButton
              getCopyText={() =>
                convertMarkdownTablesToTsv(
                  removeThinkingTokens(getTextContent(rawPackets)) as string
                )
              }
              getHtmlContent={() => finalAnswerRef.current?.innerHTML || ""}
<<<<<<< HEAD
              tertiary
              data-testid="AgentMessage/copy-button"
            />
            <IconButton
              icon={SvgThumbsUp}
              onClick={() => handleFeedbackClick("like")}
              tertiary
              transient={isFeedbackTransient("like")}
=======
              data-testid="AgentMessage/copy-button"
            />
            <SelectButton
              icon={SvgThumbsUp}
              onClick={() => handleFeedbackClick("like")}
              variant="select-light"
              state={isFeedbackTransient("like") ? "selected" : "empty"}
>>>>>>> origin/main
              tooltip={
                currentFeedback === "like" ? "Remove Like" : "Good Response"
              }
              data-testid="AgentMessage/like-button"
            />
<<<<<<< HEAD
            <IconButton
              icon={SvgThumbsDown}
              onClick={() => handleFeedbackClick("dislike")}
              tertiary
              transient={isFeedbackTransient("dislike")}
=======
            <SelectButton
              icon={SvgThumbsDown}
              onClick={() => handleFeedbackClick("dislike")}
              variant="select-light"
              state={isFeedbackTransient("dislike") ? "selected" : "empty"}
>>>>>>> origin/main
              tooltip={
                currentFeedback === "dislike"
                  ? "Remove Dislike"
                  : "Bad Response"
              }
              data-testid="AgentMessage/dislike-button"
            />
<<<<<<< HEAD
=======
            {ttsEnabled && (
              <TTSButton
                text={
                  removeThinkingTokens(getTextContent(rawPackets)) as string
                }
              />
            )}
>>>>>>> origin/main

            {onRegenerate &&
              messageId !== undefined &&
              parentMessage &&
              llmManager && (
                <div data-testid="AgentMessage/regenerate">
                  <LLMPopover
                    llmManager={llmManager}
                    currentModelName={currentModelName}
                    onSelect={(modelName) => {
                      const llmDescriptor = parseLlmDescriptor(modelName);
                      const regenerator = onRegenerate({
                        messageId,
                        parentMessage,
                      });
                      regenerator(llmDescriptor);
                    }}
<<<<<<< HEAD
                    folded
=======
                    foldable
>>>>>>> origin/main
                  />
                </div>
              )}

            {nodeId && (citations.length > 0 || documentMap.size > 0) && (
              <SourcesTagWrapper
                citations={citations}
                documentMap={documentMap}
                nodeId={nodeId}
                selectedMessageForDocDisplay={selectedMessageForDocDisplay}
                documentSidebarVisible={documentSidebarVisible}
                updateCurrentDocumentSidebarVisible={
                  updateCurrentDocumentSidebarVisible
                }
                updateCurrentSelectedNodeForDocDisplay={
                  updateCurrentSelectedNodeForDocDisplay
                }
              />
            )}
          </div>
        </TooltipGroup>
      </div>
    </>
  );
}
