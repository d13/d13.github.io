export function countClick(name: string) {
  // SEE: without a title, GoatCounter records the element's HTML. https://www.goatcounter.com/help/events
  return { 'data-goatcounter-click': name, 'data-goatcounter-title': name };
}
