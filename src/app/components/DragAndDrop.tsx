"use client";
import { FileUp } from 'lucide-react';
import React from 'react';
import { toast } from 'react-toastify';

interface DragAndDropProps {
     triggerText?: string;
     className?: string,
     id?: string,
     multiple?: boolean;
     accept: string;
     maxSize?: number;
     maxItems?: number;
     onFilesSelected: ((files: File[]) => void);
     filesSelected: File[];
     content?: React.ReactNode,
     disabled?:boolean
}

const ALLOWED_EXTENSIONS = new Set([
     "pdf",
     "doc",
     "docx",
     "png",
     "jpg",
     "jpeg",
     "webp",
     "gif",
]);

const ALLOWED_MIME_TYPES = new Set([
     "application/pdf",
     "application/msword",
     "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
     "image/png",
     "image/jpeg",
     "image/webp",
     "image/gif",
]);

export function validateUploadedFile(file: File, ALLOWED_EXTENSIONS:Set<string>, ALLOWED_MIME_TYPES:Set<string>): boolean {
     const fileName = file.name ?? "";
     const extension = fileName.includes(".")
          ? fileName.split(".").pop()?.toLowerCase() ?? ""
          : "";

     const mimeType = (file.type || "").toLowerCase();

     const hasAllowedExtension = ALLOWED_EXTENSIONS.has(extension);
     const hasAllowedMime = ALLOWED_MIME_TYPES.has(mimeType);

     // Certaines balises peuvent avoir un MIME vide ou incomplet.
     // On garde l’extension comme garde-fou.
     if (!hasAllowedExtension && !hasAllowedMime) {
          return false
     }
     return true
}

const DragAndDrop: React.FC<DragAndDropProps> = ({
     triggerText,
     className,
     id,
     multiple = true,
     accept,
     maxSize = 3.5,
     maxItems = 5,
     onFilesSelected,
     filesSelected,
     content,
     disabled
}) => {
     const MAX_FILE_SIZE = maxSize * 1024 * 1024;

     const processFiles = (fileList: FileList | null) => {
          if (!fileList || fileList.length === 0) return;

          if (filesSelected.length >= maxItems) {
               toast.error(`Nombre maximum(${maxItems}) de fichiers atteint`);
               return;
          }

          const sortedFiles = (arr:File[]) => {     
               return arr.filter(newFile => 
                    !filesSelected.some(existingFile => existingFile.name === newFile.name)
               );
          }
          
          const files = sortedFiles(Array.from(fileList));

          const validFiles: File[] = [];
          const oversizedFiles: string[] = [];
          
          files.forEach((file) => {
               if (file.size > MAX_FILE_SIZE || !validateUploadedFile(file, new Set(accept.split(',')), ALLOWED_MIME_TYPES)) {
                    oversizedFiles.push(file.name);
               } else {
                    if (validateUploadedFile(file, new Set(accept.split(',')), ALLOWED_MIME_TYPES))  validFiles.push(file);
               }
          });

          if (oversizedFiles.length > 0) {
               toast.error(`${oversizedFiles.length} fichier(s) invalides : ${accept} (max ${maxSize}MB)`);
          }

          if (validFiles.length > maxItems) {
               toast.error(`Maximum ${maxItems} fichier(s) autorisé(s)`);
               validFiles.splice(maxItems);
          }

          if (filesSelected.length < maxItems) {
               validFiles.splice(maxItems - filesSelected.length)
          }
          if (validFiles.length > 0) {
               onFilesSelected([...Array.from(validFiles), ...filesSelected]);
          }          
     };

     const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
          processFiles(e.target.files);
     };

     const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
          e.preventDefault();
          e.stopPropagation(); // Empêche le comportement par défaut du navigateur lors du drop
          processFiles(e.dataTransfer.files);
     };

     const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
          e.preventDefault();
          e.stopPropagation(); // Empêche le comportement par défaut du navigateur lors du drag over i.e au survol de la zone de drop
     };

     return (
          <label
               htmlFor={`{${id ? id : "file-input"}`}
               className={` ${className ? className : ""} `}
               onDrop={handleDrop}
               onDragOver={(e)=>{
                    // e.currentTarget.classList.add("w-[25vw]")
                    // e.currentTarget.classList.add("h-[25vh]")
                    handleDragOver(e);
               }}
               onDragLeave={(e)=>{
                    // e.currentTarget.classList.remove("w-[25vw]")
                    // e.currentTarget.classList.remove("h-[25vh]")
               }}
          >
               {content 
                    ? content 
                    :<div className=' flex flex-row justify-center items-center gap-2 ' ><FileUp size={22} strokeWidth={1.3} /><span>{triggerText ?? ""}</span></div>
               }
                
               {/* <div className=' text-[12px] ' >{accept}</div>  */}
               <input
                    type="file"
                    id={`{${id ? id : "file-input"}`}
                    multiple={multiple}
                    accept={accept}
                    onChange={handleChange}
                    disabled={disabled !== undefined ? disabled : false}
                    className="hidden"
               />
          </label>
     );
};

export default DragAndDrop;
