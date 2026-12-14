// adreste olmayan parametreyi router undefined olarak verir
export const orEmpty = (value: string | undefined): string => value ?? '';
