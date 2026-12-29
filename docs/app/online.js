// README 中的演示链接直接滚动到滑块，保留考点上下文。
function openLinkedDemo() {
  if (!/^#learn\/(?:3|5|7|8|13)\/demo$/.test(location.hash)) return;
  requestAnimationFrame(() => document.querySelector('.lab')?.scrollIntoView({block:'start'}));
}
window.addEventListener('hashchange', openLinkedDemo);
openLinkedDemo();
