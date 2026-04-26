import { AppSettings, Language } from './types.ts';
import { SETTINGS, TRANSLATIONS } from './constants.ts';

export const calculateProductCost = (priceUsd: number, settings: AppSettings) => {
  const baseRon = priceUsd * settings.CURS_VALUTAR;
  const kakoTax = baseRon * settings.TAXA_KAKO;
  const adminCom = baseRon * settings.COMISION_ADMIN;
  const total = baseRon + kakoTax + adminCom;
  
  return {
    baseRon,
    kakoTax,
    adminCom,
    total
  };
};

export const calculateShippingCost = (
  productWeight: number, 
  parcelTotalWeight: number, 
  parcelTotalCost: number,
  settings: AppSettings
) => {
  if (!parcelTotalWeight || !parcelTotalCost || !productWeight) {
    return { baseShipping: 0, adminCom: 0, total: 0 };
  }
  
  const baseShipping = (productWeight / parcelTotalWeight) * parcelTotalCost;
  const adminCom = baseShipping * settings.COMISION_ADMIN;
  const total = baseShipping + adminCom;

  return {
    baseShipping,
    adminCom,
    total
  };
};

export const formatMoney = (amount: number) => {
  return new Intl.NumberFormat('ro-RO', { style: 'currency', currency: 'RON' }).format(amount);
};

export const generateId = () => Math.random().toString(36).substring(2, 9);

export const getDefaultSizes = (category: string): string[] => {
  const clothes = ['T-shirts', 'Hoodies', 'Sweatshirts', 'Pants', 'Jeans'];
  if (clothes.includes(category)) {
    return ['S', 'M', 'L', 'XL'];
  }
  if (category === 'Shoes') {
    return Array.from({ length: 10 }, (_, i) => (36 + i).toString());
  }
  return ['One Size'];
};

export const useTranslation = (lang: Language) => {
  return (key: string, dynamicValues?: Record<string, string|number>) => {
    let text = TRANSLATIONS[lang]?.[key] || TRANSLATIONS['en'][key] || key;
    if (dynamicValues) {
      Object.keys(dynamicValues).forEach(k => {
        text = text.replace(`{{${k}}}`, String(dynamicValues[k]));
      });
    }
    return text;
  };
};
