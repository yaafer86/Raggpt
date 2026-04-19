"use client";

<<<<<<< HEAD
import React, {
  useState,
  useMemo,
  useCallback,
  FunctionComponent,
} from "react";
=======
import React, { useState, useMemo, useCallback } from "react";
>>>>>>> origin/main
import { cn } from "@/lib/utils";
import { StopReason } from "@/app/app/services/streamingModels";
import { FullChatState } from "../interfaces";
import { TurnGroup } from "./transformers";
import {
  getToolName,
  getToolIcon,
  isToolComplete,
} from "../toolDisplayHelpers";
import {
  TimelineRendererComponent,
  TimelineRendererOutput,
} from "./TimelineRendererComponent";
import Tabs from "@/refresh-components/Tabs";
import { SvgBranch, SvgFold, SvgExpand } from "@opal/icons";
<<<<<<< HEAD
import { StepContainer } from "./StepContainer";
import { isResearchAgentPackets } from "@/app/app/message/messageComponents/timeline/packetHelpers";
import { IconProps } from "@/components/icons/icons";
import IconButton from "@/refresh-components/buttons/IconButton";
=======
import { Button } from "@opal/components";
import { TimelineRow } from "@/app/app/message/messageComponents/timeline/primitives/TimelineRow";
import { TimelineSurface } from "@/app/app/message/messageComponents/timeline/primitives/TimelineSurface";
import { TimelineTopSpacer } from "@/app/app/message/messageComponents/timeline/primitives/TimelineTopSpacer";
import { TimelineStepComposer } from "./TimelineStepComposer";
>>>>>>> origin/main

export interface ParallelTimelineTabsProps {
  /** Turn group containing parallel steps */
  turnGroup: TurnGroup;
  /** Chat state for rendering content */
  chatState: FullChatState;
  /** Whether the stop packet has been seen */
  stopPacketSeen: boolean;
  /** Reason for stopping (if stopped) */
  stopReason?: StopReason;
  /** Whether this is the last turn group (affects connector line) */
  isLastTurnGroup: boolean;
<<<<<<< HEAD
  /** Additional class names */
  className?: string;
=======
  /** Whether this is the first turn group (affects connector line) */
  isFirstTurnGroup: boolean;
>>>>>>> origin/main
}

export function ParallelTimelineTabs({
  turnGroup,
  chatState,
  stopPacketSeen,
  stopReason,
  isLastTurnGroup,
<<<<<<< HEAD
  className,
=======
  isFirstTurnGroup,
>>>>>>> origin/main
}: ParallelTimelineTabsProps) {
  const [activeTab, setActiveTab] = useState(turnGroup.steps[0]?.key ?? "");
  const [isExpanded, setIsExpanded] = useState(true);
  const [isHover, setIsHover] = useState(false);
  const handleToggle = useCallback(() => setIsExpanded((prev) => !prev), []);
<<<<<<< HEAD
=======
  const handleHeaderEnter = useCallback(() => setIsHover(true), []);
  const handleHeaderLeave = useCallback(() => setIsHover(false), []);
  const topSpacerVariant = isFirstTurnGroup ? "first" : "none";
  const shouldShowResults = !(!isExpanded && stopPacketSeen);
>>>>>>> origin/main

  // Find the active step based on selected tab
  const activeStep = useMemo(
    () => turnGroup.steps.find((step) => step.key === activeTab),
    [turnGroup.steps, activeTab]
  );

  // Memoized loading states for each step
  const loadingStates = useMemo(
    () =>
      new Map(
        turnGroup.steps.map((step) => [
          step.key,
          !stopPacketSeen &&
            step.packets.length > 0 &&
            !isToolComplete(step.packets),
        ])
      ),
    [turnGroup.steps, stopPacketSeen]
  );

<<<<<<< HEAD
  // Check if any step is a research agent (only research agents get collapse button)
  const hasResearchAgent = useMemo(
    () => turnGroup.steps.some((step) => isResearchAgentPackets(step.packets)),
    [turnGroup.steps]
  );
  //will be removed on cleanup
  // Stable callbacks to avoid creating new functions on every render
  const noopComplete = useCallback(() => {}, []);

  const renderTabContent = useCallback(
    (results: TimelineRendererOutput) => {
      if (isResearchAgentPackets(activeStep?.packets ?? [])) {
        return (
          <>
            {results.map((result, index) => (
              <React.Fragment key={index}>{result.content}</React.Fragment>
            ))}
          </>
        );
      }

      return (
        <>
          {results.map((result, index) => (
            <StepContainer
              key={index}
              stepIcon={result.icon as FunctionComponent<IconProps> | undefined}
              header={result.status}
              isExpanded={result.isExpanded}
              onToggle={result.onToggle}
              collapsible={true}
              isLastStep={index === results.length - 1 && isLastTurnGroup}
              isFirstStep={false}
              isHover={result.isHover}
            >
              {result.content}
            </StepContainer>
          ))}
        </>
      );
    },
    [activeStep?.packets, isLastTurnGroup]
  );

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <div className="flex flex-col w-full">
        <div
          className="flex w-full"
          onMouseEnter={() => setIsHover(true)}
          onMouseLeave={() => setIsHover(false)}
        >
          {/* Left column: Icon + connector line */}
          <div className="flex flex-col items-center w-9 pt-2">
            <div
              className={cn(
                "size-5 flex items-center justify-center text-text-02",
=======
  const renderTabContent = useCallback(
    (results: TimelineRendererOutput) => (
      <TimelineStepComposer
        results={results}
        isLastStep={isLastTurnGroup}
        isFirstStep={false}
        isSingleStep={false}
        collapsible={true}
      />
    ),
    [isLastTurnGroup]
  );

  const hasActivePackets = Boolean(activeStep && activeStep.packets.length > 0);
  const headerIsLast =
    isLastTurnGroup && (!shouldShowResults || !hasActivePackets);

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <div className="flex flex-col w-full">
        <TimelineRow
          railVariant="rail"
          isFirst={isFirstTurnGroup}
          isLast={headerIsLast}
          isHover={isHover}
          disableTopConnectorHover={true}
          icon={
            <div
              className={cn(
                "h-[var(--timeline-branch-icon-wrapper-size)] w-[var(--timeline-branch-icon-wrapper-size)] flex items-center justify-center text-text-02",
>>>>>>> origin/main
                isHover &&
                  "text-text-inverted-05 bg-background-neutral-inverted-00 rounded-full"
              )}
            >
<<<<<<< HEAD
              <SvgBranch className="w-3 h-3" />
            </div>
            {/* Connector line */}
            <div
              className={cn(
                "w-px flex-1 bg-border-01",
                isHover && "bg-border-04"
              )}
            />
          </div>

          {/* Right column: Tabs + collapse button */}
          <div
            className={cn(
              "w-full pl-1 bg-background-tint-00",
              isHover && "bg-background-tint-02"
            )}
          >
            <Tabs.List
              variant="pill"
              enableScrollArrows
              className={cn(
                isHover && "bg-background-tint-02",
                "transition-colors duration-200"
              )}
              rightContent={
                <IconButton
                  tertiary
                  onClick={handleToggle}
                  icon={isExpanded ? SvgFold : SvgExpand}
                />
              }
            >
              {turnGroup.steps.map((step) => (
                <Tabs.Trigger
                  key={step.key}
                  value={step.key}
                  variant="pill"
                  isLoading={loadingStates.get(step.key)}
                >
                  <span className="flex items-center gap-1.5">
                    {getToolIcon(step.packets)}
                    {getToolName(step.packets)}
                  </span>
                </Tabs.Trigger>
              ))}
            </Tabs.List>
          </div>
        </div>
        <div className="w-full">
          <TimelineRendererComponent
            key={`${activeTab}-${isExpanded}`}
            packets={
              !isExpanded && stopPacketSeen ? [] : activeStep?.packets ?? []
            }
            chatState={chatState}
            onComplete={noopComplete}
=======
              <SvgBranch className="h-[var(--timeline-branch-icon-size)] w-[var(--timeline-branch-icon-size)]" />
            </div>
          }
        >
          <TimelineSurface
            className="flex-1 flex flex-col"
            isHover={isHover}
            roundedBottom={headerIsLast}
          >
            <TimelineTopSpacer variant={topSpacerVariant} />

            <div
              className="flex items-center min-h-[var(--timeline-step-header-height)] pl-[var(--timeline-header-padding-left)] pr-[var(--timeline-header-padding-right)]"
              onMouseEnter={handleHeaderEnter}
              onMouseLeave={handleHeaderLeave}
            >
              <Tabs.List
                variant="pill"
                enableScrollArrows
                className={cn(
                  isHover && "bg-background-tint-02",
                  "transition-colors duration-200"
                )}
                rightContent={
                  <Button
                    prominence="tertiary"
                    size="sm"
                    onClick={handleToggle}
                    icon={isExpanded ? SvgFold : SvgExpand}
                  />
                }
              >
                {turnGroup.steps.map((step) => (
                  <Tabs.Trigger
                    key={step.key}
                    value={step.key}
                    variant="pill"
                    isLoading={loadingStates.get(step.key)}
                  >
                    <span className="flex items-center gap-1.5">
                      {getToolIcon(step.packets)}
                      {getToolName(step.packets)}
                    </span>
                  </Tabs.Trigger>
                ))}
              </Tabs.List>
            </div>
          </TimelineSurface>
        </TimelineRow>

        {shouldShowResults && activeStep && (
          <TimelineRendererComponent
            key={`${activeTab}-${isExpanded}`}
            packets={activeStep.packets}
            chatState={chatState}
>>>>>>> origin/main
            animate={!stopPacketSeen}
            stopPacketSeen={stopPacketSeen}
            stopReason={stopReason}
            defaultExpanded={isExpanded}
            isLastStep={isLastTurnGroup}
            isHover={isHover}
          >
            {renderTabContent}
          </TimelineRendererComponent>
<<<<<<< HEAD
        </div>
=======
        )}
>>>>>>> origin/main
      </div>
    </Tabs>
  );
}

export default ParallelTimelineTabs;
