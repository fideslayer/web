import { z } from "zod";

export const archiveFilterSchema = z.enum(["all", "unarchived", "archived"]);
