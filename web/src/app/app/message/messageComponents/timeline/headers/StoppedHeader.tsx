import React from "react";
import { SvgFold, SvgExpand } from "@opal/icons";
<<<<<<< HEAD
import Button from "@/refresh-components/buttons/Button";
import Text from "@/refresh-components/texts/Text";
=======
import { Button } from "@opal/components";
import Text from "@/refresh-components/texts/Text";
import { cn, noProp } from "@/lib/utils";
>>>>>>> origin/main

export interface StoppedHeaderProps {
  totalSteps: number;
  collapsible: boolean;
  isExpanded: boolean;
  onToggle: () => void;
}

/** Header when user stopped/cancelled */
export const StoppedHeader = React.memo(function StoppedHeader({
  totalSteps,
  collapsible,
  isExpanded,
  onToggle,
}: StoppedHeaderProps) {
<<<<<<< HEAD
  return (
    <>
      <Text as="p" mainUiAction text03>
        Interrupted Thinking
      </Text>
      {collapsible && totalSteps > 0 && (
        <Button
          tertiary
          onClick={onToggle}
=======
  const isInteractive = collapsible && totalSteps > 0;

  return (
    <div
      role={isInteractive ? "button" : undefined}
      onClick={isInteractive ? onToggle : undefined}
      className={cn(
        "flex items-center justify-between w-full rounded-12",
        isInteractive ? "cursor-pointer" : "cursor-default"
      )}
      aria-disabled={isInteractive ? undefined : true}
    >
      <div className="px-[var(--timeline-header-text-padding-x)] py-[var(--timeline-header-text-padding-y)]">
        <Text as="p" mainUiAction text03>
          Interrupted Thinking
        </Text>
      </div>

      {isInteractive && (
        <Button
          prominence="tertiary"
          size="md"
          onClick={noProp(onToggle)}
>>>>>>> origin/main
          rightIcon={isExpanded ? SvgFold : SvgExpand}
          aria-label={isExpanded ? "Collapse timeline" : "Expand timeline"}
          aria-expanded={isExpanded}
        >
<<<<<<< HEAD
          {totalSteps} {totalSteps === 1 ? "step" : "steps"}
        </Button>
      )}
    </>
=======
          {`${totalSteps} ${totalSteps === 1 ? "step" : "steps"}`}
        </Button>
      )}
    </div>
>>>>>>> origin/main
  );
});
