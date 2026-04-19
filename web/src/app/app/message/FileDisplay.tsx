"use client";

<<<<<<< HEAD
import { useState } from "react";
=======
import { ReactNode, useState } from "react";
import { cn } from "@/lib/utils";
>>>>>>> origin/main
import { ChatFileType, FileDescriptor } from "@/app/app/interfaces";
import Attachment from "@/refresh-components/Attachment";
import { InMessageImage } from "@/app/app/components/files/images/InMessageImage";
import CsvContent from "@/components/tools/CSVContent";
<<<<<<< HEAD
import TextView from "@/components/chat/TextView";
import { MinimalOnyxDocument } from "@/lib/search/interfaces";
import { cn } from "@/lib/utils";
import ExpandableContentWrapper from "@/components/tools/ExpandableContentWrapper";

interface FileDisplayProps {
  files: FileDescriptor[];
  alignBubble?: boolean;
}

export default function FileDisplay({ files, alignBubble }: FileDisplayProps) {
=======
import PreviewModal from "@/sections/modals/PreviewModal";
import { MinimalOnyxDocument } from "@/lib/search/interfaces";
import ExpandableContentWrapper from "@/components/tools/ExpandableContentWrapper";

interface FileContainerProps {
  children: ReactNode;
  className?: string;
  id?: string;
}

interface FileDisplayProps {
  files: FileDescriptor[];
}

function FileContainer({ children, className, id }: FileContainerProps) {
  return (
    <div
      id={id}
      className={cn("flex w-full flex-col items-end gap-2 py-2", className)}
    >
      {children}
    </div>
  );
}

export default function FileDisplay({ files }: FileDisplayProps) {
>>>>>>> origin/main
  const [close, setClose] = useState(true);
  const [previewingFile, setPreviewingFile] = useState<FileDescriptor | null>(
    null
  );
  const textFiles = files.filter(
    (file) =>
      file.type === ChatFileType.PLAIN_TEXT ||
      file.type === ChatFileType.DOCUMENT
  );
  const imageFiles = files.filter((file) => file.type === ChatFileType.IMAGE);
<<<<<<< HEAD
  const csvFiles = files.filter((file) => file.type === ChatFileType.CSV);
=======
  // TODO(danelegend): XLSX files are binary (OOXML) and will fail to parse in CsvContent.
  // The backend should convert XLSX to CSV text before serving via /api/chat/file,
  // or XLSX should be split into a separate ChatFileType and rendered as an Attachment.
  const tabularFiles = files.filter(
    (file) => file.type === ChatFileType.TABULAR
  );
>>>>>>> origin/main

  const presentingDocument: MinimalOnyxDocument = {
    document_id: previewingFile?.id ?? "",
    semantic_identifier: previewingFile?.name ?? "",
  };

  return (
    <>
      {previewingFile && (
<<<<<<< HEAD
        <TextView
=======
        <PreviewModal
>>>>>>> origin/main
          presentingDocument={presentingDocument}
          onClose={() => setPreviewingFile(null)}
        />
      )}

      {textFiles.length > 0 && (
<<<<<<< HEAD
        <div
          id="onyx-file"
          className={cn("m-2 auto", alignBubble && "ml-auto")}
        >
          <div className="flex flex-col items-end gap-2">
            {textFiles.map((file) => (
              <Attachment
                key={file.id}
                fileName={file.name || file.id}
                open={() => setPreviewingFile(file)}
              />
            ))}
          </div>
        </div>
      )}

      {imageFiles.length > 0 && (
        <div
          id="onyx-image"
          className={cn("m-2 auto", alignBubble && "ml-auto")}
        >
          <div className="flex flex-col items-end gap-2">
            {imageFiles.map((file) => (
              <InMessageImage key={file.id} fileId={file.id} />
            ))}
          </div>
        </div>
      )}

      {csvFiles.length > 0 && (
        <div className={cn("m-2 auto", alignBubble && "ml-auto")}>
          <div className="flex flex-col items-end gap-2">
            {csvFiles.map((file) => {
              return (
                <div key={file.id} className="w-fit">
                  {close ? (
                    <>
                      <ExpandableContentWrapper
                        fileDescriptor={file}
                        close={() => setClose(false)}
                        ContentComponent={CsvContent}
                      />
                    </>
                  ) : (
                    <Attachment
                      open={() => setClose(true)}
                      fileName={file.name || file.id}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
=======
        <FileContainer id="onyx-file">
          {textFiles.map((file) => (
            <Attachment
              key={file.id}
              fileName={file.name || file.id}
              open={() => setPreviewingFile(file)}
            />
          ))}
        </FileContainer>
      )}

      {imageFiles.length > 0 && (
        <FileContainer id="onyx-image">
          {imageFiles.map((file) => (
            <InMessageImage key={file.id} fileId={file.id} />
          ))}
        </FileContainer>
      )}

      {tabularFiles.length > 0 && (
        <FileContainer className="overflow-auto">
          {tabularFiles.map((file) =>
            close ? (
              <ExpandableContentWrapper
                key={file.id}
                fileDescriptor={file}
                close={() => setClose(false)}
                ContentComponent={CsvContent}
              />
            ) : (
              <Attachment
                key={file.id}
                open={() => setClose(true)}
                fileName={file.name || file.id}
              />
            )
          )}
        </FileContainer>
>>>>>>> origin/main
      )}
    </>
  );
}
