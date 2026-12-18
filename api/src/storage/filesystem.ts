import Config from "../config/config.js";
import path from "node:path";
import {open, rm, stat} from "node:fs/promises";

export default class Filesystem {

  public async open(filepath:string, operation:string){
    const validatedPath = this.validatePath(filepath);
    return await open(validatedPath, operation);
  }

  public async isExists(filepath:string){
    const validatedPath = this.validatePath(filepath);
    try{
      const stats = await stat(validatedPath);
      return stats.isDirectory() || stats.isFile();
    }catch (error){
      return false;
    }
  }

  public async remove(filepath:string){
    const validatedPath = this.validatePath(filepath);
    await rm(validatedPath);

  }
  private validatePath(requestedPath: string){
    const root = path.resolve(Config.DATA_STORAGE);
    const target = path.resolve(requestedPath);

    if (target !== root && !target.startsWith(root + path.sep)){
      throw Error(`Invalid storage path: ${root + path.sep}`);
    }
    return target;
  }
};