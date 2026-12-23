import { Body, Controller, Get, HttpException, HttpStatus, Param, Post, Res } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import * as fs from "fs";
import * as path from "path";
import type { FastifyReply } from "fastify";
import { getMediaDir, resolveSafeMediaFile, type MediaFolder } from "@/common/app-paths";

const MIME_TO_EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/bmp": "bmp",
  "image/avif": "avif",
};

const EXT_TO_MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".bmp": "image/bmp",
  ".avif": "image/avif",
};

@Controller("media")
export class MediaController {
  @Post("upload")
  uploadImage(@Body() body: { folder?: MediaFolder; dataUrl?: string }) {
    const folder: MediaFolder = body.folder === "customers" || body.folder === "store" ? body.folder : "products";
    const raw = (body.dataUrl || "").trim();
    const match = /^data:(image\/(?:png|jpeg|jpg|webp|gif|bmp|avif));base64,([\s\S]+)$/i.exec(raw);
    if (!match) {
      throw new HttpException("Invalid image payload. Expected PNG, JPG, WEBP, GIF, BMP, or AVIF image.", HttpStatus.BAD_REQUEST);
    }

    const mime = match[1].toLowerCase();
    const ext = MIME_TO_EXT[mime] || "png";
    const buffer = Buffer.from(match[2].replace(/\s+/g, ""), "base64");
    if (buffer.byteLength > 5 * 1024 * 1024) {
      throw new HttpException("Image exceeds 5MB limit.", HttpStatus.BAD_REQUEST);
    }

    const fileName = `${randomUUID()}.${ext}`;
    const fullPath = path.join(getMediaDir(folder), fileName);
    fs.writeFileSync(fullPath, buffer);

    return {
      success: true,
      data: {
        url: `/media/${folder}/${fileName}`,
        fileName,
      },
    };
  }

  @Get(":folder/:filename")
  serveImage(
    @Param("folder") folder: string,
    @Param("filename") filename: string,
    @Res() reply: FastifyReply
  ) {
    let fullPath: string;
    try {
      fullPath = resolveSafeMediaFile(folder, filename);
    } catch {
      throw new HttpException("Invalid media path", HttpStatus.BAD_REQUEST);
    }
    if (!fs.existsSync(fullPath)) {
      throw new HttpException("Media file not found", HttpStatus.NOT_FOUND);
    }
    const ext = path.extname(fullPath).toLowerCase();
    const mime = EXT_TO_MIME[ext] || "application/octet-stream";
    const buf = fs.readFileSync(fullPath);
    return reply.header("Cache-Control", "public, max-age=31536000, immutable").type(mime).send(buf);
  }
}
