import { Injectable, NotFoundException, type PipeTransform } from "@nestjs/common";
import { isValidObjectId } from "mongoose";

@Injectable()
export class ObjectIdPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    if (!isValidObjectId(value)) throw new NotFoundException("This entry no longer exists");
    return value;
  }
}
