// @vitest-environment node
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import path from 'node:path';

describe('Electron desktop window',()=>{
  it('removes the native menu and loads the packaged editor with isolation enabled',async()=>{
    let created;const readyHandlers={},windowHandlers={};
    class BrowserWindow {
      constructor(options){this.options=options;created=this;this.webContents={setWindowOpenHandler:vi.fn(),on:vi.fn()};}
      once(name,handler){readyHandlers[name]=handler} on(name,handler){windowHandlers[name]=handler}
      show=vi.fn(); loadFile=vi.fn(); loadURL=vi.fn();
      static getAllWindows(){return [created]}
    }
    const menu={setApplicationMenu:vi.fn()},app={isPackaged:true,whenReady:()=>Promise.resolve(),on:vi.fn(),setAppUserModelId:vi.fn(),quit:vi.fn()};
    const source=readFileSync(new URL('../electron/main.cjs',import.meta.url),'utf8');
    runInNewContext(source,{require:name=>name==='electron'?{app,BrowserWindow,Menu:menu,shell:{openExternal:vi.fn()}}:requireNode(name),__dirname:'/app/electron',process:{platform:'linux'}});
    await Promise.resolve();await Promise.resolve();
    expect(menu.setApplicationMenu).toHaveBeenCalledWith(null);expect(created.loadFile).toHaveBeenCalledWith(path.join('/app','dist','index.html'));
    expect(created.options.webPreferences).toMatchObject({contextIsolation:true,nodeIntegration:false,sandbox:true});
    readyHandlers['ready-to-show']();expect(created.show).toHaveBeenCalledOnce();
  });
});
function requireNode(name){if(name==='node:path')return path;throw new Error(`Unexpected import: ${name}`)}
