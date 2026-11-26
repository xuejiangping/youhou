// ==UserScript==
// @name         pip
// @namespace    http://tampermonkey.net/
// @version      2026-08-27
// @description  文档画中画视频
// @author       xuejiangping
// @match        https://www.bilibili.com/bangumi/*
// @run-at       document-end
// @icon         https://www.google.com/s2/favicons?sz=64&domain=youtube.com
// @grant        GM_xmlhttpRequest
// @require      https://xuejiangping.github.io/youhou/dist/utils/yh-utils.umd.cjs?a=1
// ==/UserScript==



class Pip {
  aspectRatio = 3 / 4
  isInPip = false
  pipSelector = '.main-container .plp-player'
  constructor() {
    this.init()

  }
  async init() {
    const { video,player } = await waitForElement(() => {
      const player = document.querySelector(this.pipSelector)
      const video = player?.querySelector('video')
      if (player && video) return { player,video }
    })

    this.player = player


    video.addEventListener('loadedmetadata',() => {
      this.aspectRatio = video.videoHeight / video.videoWidth
    })

    /**@type {HTMLElement} */
    this.sendingArea = this.player.querySelector('.bpx-player-sending-area')
    this.sendingAreaDisplay = this.sendingArea.style.display
    this.origninalContainer = this.player.parentElement
    this.addPipBtn()
  }



  addPipBtn() {
    const btn = document.createElement('button')
    this.pipBtn = btn
    btn.textContent = 'pip'
    btn.addEventListener('click',() => this.isInPip ? this.restore() : this.start())
    btn.style.position = 'absolute'
    btn.style.top = '0px'
    btn.style.left = '0px'
    btn.style.zIndex = '99'
    this.origninalContainer.style.position = 'relative'
    this.origninalContainer.appendChild(btn)
  }




  setSendingAreaDisplay(none) {
    this.sendingArea.style.display = none ? 'none' : this.sendingAreaDisplay
  }

  createPipContainer() {
    const div = document.createElement('div')
    this.pipContainer = div
    div.setAttribute('data-ctrl-hidden',true)
    div.style.maxWidth = `${this.pw.innerWidth}px`
    div.style.maxHeight = `${this.pw.innerHeight}px`

    this.pw.document.body.appendChild(div)
  }





  async start(width = 400) {
    if (this.isInPip) return
    /**@type {Window} */
    this.pw = await documentPictureInPicture.requestWindow({
      preferInitialWindowPlacement: true,
      width,height: this.aspectRatio * width - 25
    })
    this.pw.document.body.style.minWidth = 'unset'



    this.pw.onresize = (e) => {
      this.pipContainer.style.maxWidth = `${this.pw.innerWidth}px`
      this.pipContainer.style.maxHeight = `${this.pw.innerHeight}px`
    }

    this.pw.addEventListener('pagehide',() => {
      console.log('PiP 窗口关闭');
      this.restore();
    });






    this.createPipContainer()
    this.setSendingAreaDisplay(true)

    this.copyStyles(document,this.pw.document)

    this.pipContainer.appendChild(this.player)
    this.isInPip = true
  }

  restore() {
    if (!this.isInPip) return
    this.setSendingAreaDisplay()
    this.origninalContainer.appendChild(this.player)
    this.pw.close()
    this.pw = null
    this.isInPip = false
  }

  copyStyles(sourceDoc,targetDoc) {
    // 复制外部 CSS 和内部 CSS
    [...sourceDoc.styleSheets].forEach((sheet) => {
      try {
        const css = [...sheet.cssRules]
          .map(rule => rule.cssText)
          .join('');

        const style = targetDoc.createElement('style');

        style.textContent = css;

        targetDoc.head.append(style);
      } catch {
        // 跨域样式表无法读取 cssRules 时
        const link = targetDoc.createElement('link');

        link.rel = 'stylesheet';
        link.href = sheet.href;

        targetDoc.head.append(link);
      }
    });
  }



}

function waitForElement(findFN = () => null,timeout = 10000) {
  return new Promise((resolve,reject) => {
    const element = findFN()

    if (element) return resolve(element);

    const observer = new MutationObserver(() => {
      const element = findFN()

      if (element) {
        clearTimeout(timer);
        observer.disconnect();
        resolve(element);
      }
    });

    observer.observe(document.documentElement,{
      childList: true,
      subtree: true
    });

    const timer = setTimeout(() => {
      observer.disconnect();
      reject(new Error(`Element not found: ${findFN}`));
    },timeout);
  });
}




const pip = new Pip()
document.pip = pip
console.log('pip',pip)


