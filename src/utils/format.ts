export const number = (value: number) => value.toLocaleString("vi-VN");
export const money = (value: number) => `${number(value)}đ`;
