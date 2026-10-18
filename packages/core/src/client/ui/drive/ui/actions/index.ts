import { emptyTrash, moveFile, removeFile, renameFile, restoreFile, syncFiles } from './edits'
import { createFile, downloadFile, newFile, openEntry, uploadFile, uploadFolder } from './picks'
import { runChat } from '../../../chat/stream'
const acts: Record<string, (input: any, ai: any) => any> = {
        sync_files: syncFiles,
        move_file: moveFile,
        remove_file: removeFile,
        restore_file: restoreFile,
        rename_file: renameFile,
        empty_trash: emptyTrash,
        open_entry: openEntry,
        create_file: createFile,
        new_file: newFile,
        upload_file: uploadFile,
        upload_folder: uploadFolder,
        download_file: downloadFile,
        open_url: ({ url }) => (window.open(url, '_blank'), `opened ${url}`),
        send_chat: ({ prompt }) => runChat(prompt),
}
export const install = (ai: any) => Object.entries(acts).forEach(([name, fn]) => ai.override(name, (input: any, _next: any, a: any) => fn(input, a)))
export { storeFiles } from './files'
