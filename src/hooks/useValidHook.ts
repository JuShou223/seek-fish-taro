/*
 * @Author: bruce
 * @Date: 2024-09-16 15:24:16
 * @FilePath: /seek-fish-taro/src/hooks/useValidHook.ts
 * @Description:
 */
import { useMemo } from 'react';
import { useAppStore } from '@/store';

export const useValidHook = () => {
  // 验证名字
  const validateAndFormatName = name => {
    // 头尾有空格
    if (name === !name.trim()) {
      return false;
    }
    // 验证长度
    if (name.length < 2 || name.length > 20) {
      return false;
    }
    // 正则表达式验证只能包含大小写英文字母、中文和"·"
    const regex = /^[\u4e00-\u9fa5a-zA-Z·]+$/;
    return regex.test(name);
  };

  // 校验卡号
  const validateBankCardNumber = cardNumber => {
    // 删除非数字字符
    cardNumber = cardNumber.replace(/\D/g, '');
    if (String(cardNumber).length <= 10 || String(cardNumber).length >= 20) {
      return false;
    }

    // 使用 Luhn 算法进行校验
    let sum = 0;
    let shouldDouble = false;
    for (let i = cardNumber.length - 1; i >= 0; i--) {
      let digit = parseInt(cardNumber.charAt(i));
      if (shouldDouble) {
        digit *= 2;
        if (digit > 9) {
          digit -= 9;
        }
      }
      sum += digit;
      shouldDouble = !shouldDouble;
    }
    return sum % 10 === 0;
    // 一般在16-19位
  };

  // 身份证号
  const validateIdCard = idCard => {
    // 1. 检查长度
    if (idCard.length !== 18) {
      return false;
    }

    // 2. 检查前十七位是否为数字
    const regNumber = /^\d{17}$/;
    if (!regNumber.test(idCard.substring(0, 17))) {
      return false;
    }

    // 3. 校验码验证
    const factors = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
    const parity = [1, 0, 'X', 9, 8, 7, 6, 5, 4, 3, 2];
    let sum = 0;
    for (let i = 0; i < 17; i++) {
      sum += parseInt(idCard.charAt(i)) * factors[i];
    }
    const remainder = sum % 11;
    const checkDigit = parity[remainder];
    return idCard.charAt(17).toUpperCase() === checkDigit.toString();
  };

  return { validateAndFormatName, validateBankCardNumber, validateIdCard };
};
