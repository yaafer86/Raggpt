import React, { FunctionComponent } from "react";
import { cn } from "@/lib/utils";
<<<<<<< HEAD
import { SvgFold, SvgExpand } from "@opal/icons";
import Button from "@/refresh-components/buttons/Button";
import IconButton from "@/refresh-components/buttons/IconButton";
import { IconProps } from "@opal/types";
import Text from "@/refresh-components/texts/Text";
=======
import { IconProps } from "@opal/types";
import { TimelineRow } from "@/app/app/message/messageComponents/timeline/primitives/TimelineRow";
import {
  TimelineSurface,
  TimelineSurfaceBackground,
} from "@/app/app/message/messageComponents/timeline/primitives/TimelineSurface";
import { TimelineStepContent } from "@/app/app/message/messageComponents/timeline/primitives/TimelineStepContent";
>>>>>>> origin/main

export interface StepContainerProps {
  /** Main content */
  children?: React.ReactNode;
  /** Step icon component */
  stepIcon?: FunctionComponent<IconProps>;
  /** Header left slot */
  header?: React.ReactNode;
  /** Button title for toggle */
  buttonTitle?: string;
  /** Controlled expanded state */
  isExpanded?: boolean;
  /** Toggle callback */
  onToggle?: () => void;
  /** Whether collapse control is shown */
  collapsible?: boolean;
  /** Collapse button shown only when renderer supports collapsible mode */
  supportsCollapsible?: boolean;
<<<<<<< HEAD
  /** Additional class names */
  className?: string;
=======
>>>>>>> origin/main
  /** Last step (no bottom connector) */
  isLastStep?: boolean;
  /** First step (top padding instead of connector) */
  isFirstStep?: boolean;
  /** Hide header (single-step timelines) */
  hideHeader?: boolean;
  /** Hover state from parent */
  isHover?: boolean;
  /** Custom icon to show when collapsed (defaults to SvgExpand) */
  collapsedIcon?: FunctionComponent<IconProps>;
  /** Remove right padding (for reasoning content) */
  noPaddingRight?: boolean;
<<<<<<< HEAD
=======
  /** Render without rail (for nested/parallel content) */
  withRail?: boolean;
  /** Override the surface background variant */
  surfaceBackground?: TimelineSurfaceBackground;
>>>>>>> origin/main
}

/** Visual wrapper for timeline steps - icon, connector line, header, and content */
export function StepContainer({
  children,
  stepIcon: StepIconComponent,
  header,
  buttonTitle,
  isExpanded = true,
  onToggle,
  collapsible = true,
  supportsCollapsible = false,
  isLastStep = false,
  isFirstStep = false,
<<<<<<< HEAD
  className,
=======
>>>>>>> origin/main
  hideHeader = false,
  isHover = false,
  collapsedIcon: CollapsedIconComponent,
  noPaddingRight = false,
<<<<<<< HEAD
}: StepContainerProps) {
  const showCollapseControls = collapsible && supportsCollapsible && onToggle;

  return (
    <div className={cn("flex w-full", className)}>
      <div
        className={cn(
          "flex flex-col items-center w-9",
          isFirstStep && "pt-0.5",
          !isFirstStep && "pt-1.5"
        )}
      >
        {/* Icon */}
        {!hideHeader && StepIconComponent && (
          <div className="flex py-1 h-8 items-center justify-center">
            <StepIconComponent
              className={cn(
                "size-3 stroke-text-02",
                isHover && "stroke-text-04"
              )}
            />
          </div>
        )}

        {/* Connector line */}
        {!isLastStep && (
          <div
            className={cn(
              "w-px h-full bg-border-01",
              isHover && "bg-border-04"
            )}
          />
        )}
      </div>

      <div
        className={cn(
          "w-full bg-background-tint-00 transition-colors duration-200",
          isLastStep && "rounded-b-12",
          isHover && "bg-background-tint-02"
        )}
      >
        {!hideHeader && header && (
          <div className="flex items-center justify-between pl-2 pr-1 h-8">
            <Text as="p" mainUiMuted text04>
              {header}
            </Text>

            {showCollapseControls &&
              (buttonTitle ? (
                <Button
                  tertiary
                  onClick={onToggle}
                  rightIcon={
                    isExpanded ? SvgFold : CollapsedIconComponent || SvgExpand
                  }
                >
                  {buttonTitle}
                </Button>
              ) : (
                <IconButton
                  tertiary
                  onClick={onToggle}
                  icon={
                    isExpanded ? SvgFold : CollapsedIconComponent || SvgExpand
                  }
                />
              ))}
          </div>
        )}

        <div className={cn("px-2 pb-2", !noPaddingRight && "pr-8")}>
          {children}
        </div>
      </div>
    </div>
=======
  withRail = true,
  surfaceBackground,
}: StepContainerProps) {
  const iconNode = StepIconComponent ? (
    <StepIconComponent
      className={cn(
        "h-[var(--timeline-icon-size)] w-[var(--timeline-icon-size)] stroke-text-02",
        isHover && "stroke-text-04"
      )}
    />
  ) : null;

  const content = (
    <TimelineSurface
      className="flex-1 flex flex-col"
      isHover={isHover}
      roundedBottom={isLastStep}
      background={surfaceBackground}
    >
      <TimelineStepContent
        header={header}
        buttonTitle={buttonTitle}
        isExpanded={isExpanded}
        onToggle={onToggle}
        collapsible={collapsible}
        supportsCollapsible={supportsCollapsible}
        hideHeader={hideHeader}
        collapsedIcon={CollapsedIconComponent}
        noPaddingRight={noPaddingRight}
        surfaceBackground={surfaceBackground}
      >
        {children}
      </TimelineStepContent>
    </TimelineSurface>
  );

  if (!withRail) {
    return <div className="flex w-full">{content}</div>;
  }

  return (
    <TimelineRow
      railVariant="rail"
      icon={iconNode}
      showIcon={!hideHeader && Boolean(StepIconComponent)}
      iconRowVariant={hideHeader ? "compact" : "default"}
      isFirst={isFirstStep}
      isLast={isLastStep}
      isHover={isHover}
    >
      {content}
    </TimelineRow>
>>>>>>> origin/main
  );
}

export default StepContainer;
