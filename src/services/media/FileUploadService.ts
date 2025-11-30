import * as FileSystem from "expo-file-system/legacy";

export interface FileUploadTask {
  uuid: string;
  fileName: string;
  path: string;
  mimeType: string;
  size: number;
  uploadUrl: string;
}

class FileUploadService {
  static async uploadFiles(
    tasks: FileUploadTask[],
    concurrency: number = 3
  ): Promise<void> {
    if (!tasks.length) {
      return;
    }

    const queue = tasks.slice().sort((a, b) => (a.size ?? 0) - (b.size ?? 0));

    while (queue.length > 0) {
      const chunk = queue.splice(0, concurrency);
      await Promise.all(chunk.map((task) => this.uploadSingleFile(task)));
    }
  }

  private static async uploadSingleFile(task: FileUploadTask): Promise<void> {
    const { uploadUrl, path, mimeType, fileName } = task;
    if (!uploadUrl || !path) {
      throw new Error(`Missing upload url or file path for task ${task.uuid}`);
    }

    const headers: Record<string, string> = {
      "Content-Type": mimeType || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${encodeURIComponent(
        fileName
      )}"`,
    };

    await FileSystem.uploadAsync(uploadUrl, path, {
      httpMethod: "PUT",
      headers,
      uploadType: FileSystem.FileSystemUploadType.BINARY_CONTENT,
    });
  }
}

export default FileUploadService;
