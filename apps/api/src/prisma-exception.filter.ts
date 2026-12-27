import { ArgumentsHost, BadRequestException, Catch, ConflictException, NotFoundException } from "@nestjs/common";
import { BaseExceptionFilter } from "@nestjs/core";
import { Prisma } from "./generated/prisma/client.js";

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter extends BaseExceptionFilter {
  override catch(error: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost): void {
    const mapped =
      error.code === "P2002" ? new ConflictException("این مقدار (slug، SKU، بارکد یا کد) قبلاً ثبت شده است")
      : error.code === "P2025" ? new NotFoundException("Record not found")
      : error.code === "P2003" ? new BadRequestException("Related record does not exist")
      : error;
    super.catch(mapped, host);
  }
}
