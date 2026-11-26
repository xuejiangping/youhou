
export * from './GamepadController.js';
export * from './sayHello.js';
export function request_yh(options) {
  return new Promise((resolve,reject) => {
    if (typeof GM_xmlhttpRequest !== 'undefined') {
      GM_xmlhttpRequest({
        ...options,
        onload: function (res) {
          resolve(res)
        },
        onerror: function (err) {
          reject(err)
        },
        ontimeout: function () {
          reject('timeout:' + timeout)
        }
      });
    } else {
      return fetch(options)
    }
  })


}


export function splitTwoSetsBy(groupA,groupB) {
  const defaultGroup = { vals: [],map: (v) => v };
  const _groupA = Object.assign({},defaultGroup,groupA);
  const _groupB = Object.assign({},defaultGroup,groupB);

  // 1. 构建 B 的索引 Map: Key = 映射值, Value = 原始值列表(处理B中重复映射值的情况)
  const bIndex = new Map();
  for (const bVal of _groupB.vals) {
    const key = _groupB.map(bVal);
    if (!bIndex.has(key)) {
      bIndex.set(key,[]);
    }
    bIndex.get(key).push(bVal);
  }

  const inCommonA = [];
  const inCommonB = [];
  const inGroupA = [];

  // 用于追踪哪些 B 的值已经被匹配了，以便最后找出 inGroupB
  // 这里用一个 Set 存储已被匹配的 B 值的引用或索引会更复杂，
  // 简单做法：最后遍历 bIndex，剩余未空的就是独有的？
  // 不，因为是一对一匹配，我们需要标记具体的 bVal 是否被使用。
  // 为了简化，我们假设只要 Key 匹配，就消耗一个 B 的值。

  const usedBValues = new Set(); // 存储已匹配的 B 原始值

  // 2. 遍历 A 进行匹配
  for (const aVal of _groupA.vals) {
    const key = _groupA.map(aVal);

    if (bIndex.has(key) && bIndex.get(key).length > 0) {
      // 找到匹配
      const matchedBVal = bIndex.get(key).pop(); // 取出一个 B 值并移除
      inCommonA.push(aVal);
      inCommonB.push(matchedBVal);
      usedBValues.add(matchedBVal);
    } else {
      // 无匹配，A 独有
      inGroupA.push(aVal);
    }
  }

  // 3. 找出 B 独有元素
  const inGroupB = [];
  for (const bVal of _groupB.vals) {
    if (!usedBValues.has(bVal)) {
      inGroupB.push(bVal);
    }
  }

  return {
    inCommonA,
    inCommonB,
    inGroupA,
    inGroupB
  };
}


export function waitForElement(findFN = () => null,timeout = 10000) {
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


console.log('YHUtils loaded')
