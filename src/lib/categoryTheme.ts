import type {DocumentTag, Folder, FolderColorKey} from '../types';

export interface FolderVisual {
  label: string;
  swatchHex: string;
  topStripe: string;
  sealBg: string;
  sealBorder: string;
  sealText: string;
  labelText: string;
  activeTab: string;
  dotBg: string;
}

export const FOLDER_VISUALS: Record<FolderColorKey, FolderVisual> = {
  bordeaux: {
    label: 'Bordeaux',
    swatchHex: '#7A1833',
    topStripe: 'bg-gradient-to-r from-[#5E1127] via-[#8F2142] to-[#4A0D1E]',
    sealBg: 'bg-[#F7E6EB] dark:bg-[#401522]',
    sealBorder: 'border-[#9B2F4F] dark:border-[#C25474]',
    sealText: 'text-[#6B132C] dark:text-[#F4A7BE]',
    labelText: 'text-[#6B132C] dark:text-[#F4A7BE]',
    activeTab: 'bg-[#7A1833] text-white border-[#7A1833]',
    dotBg: 'bg-[#7A1833] dark:bg-[#E06C8E]',
  },
  rose: {
    label: 'Berry Rose',
    swatchHex: '#C13B63',
    topStripe: 'bg-gradient-to-r from-[#B02F55] via-[#DF6086] to-[#8F2142]',
    sealBg: 'bg-[#FCE7EE] dark:bg-[#421828]',
    sealBorder: 'border-[#D9698C] dark:border-[#DE7596]',
    sealText: 'text-[#962247] dark:text-[#F7A3BC]',
    labelText: 'text-[#962247] dark:text-[#F7A3BC]',
    activeTab: 'bg-[#C13B63] text-white border-[#C13B63]',
    dotBg: 'bg-[#C13B63] dark:bg-[#F288A8]',
  },
  emerald: {
    label: 'Emerald',
    swatchHex: '#1F6E59',
    topStripe: 'bg-gradient-to-r from-[#195A49] via-[#3A967D] to-[#134739]',
    sealBg: 'bg-[#E4F4EF] dark:bg-[#14332A]',
    sealBorder: 'border-[#3E917B] dark:border-[#55B39A]',
    sealText: 'text-[#165443] dark:text-[#7FDAC1]',
    labelText: 'text-[#165443] dark:text-[#7FDAC1]',
    activeTab: 'bg-[#1F6E59] text-white border-[#1F6E59]',
    dotBg: 'bg-[#1F6E59] dark:bg-[#5FD1B2]',
  },
  amber: {
    label: 'Marigold',
    swatchHex: '#B87414',
    topStripe: 'bg-gradient-to-r from-[#A5660D] via-[#E3A134] to-[#875007]',
    sealBg: 'bg-[#FEF2DA] dark:bg-[#38250F]',
    sealBorder: 'border-[#D99A2E] dark:border-[#E6AF4E]',
    sealText: 'text-[#824B05] dark:text-[#F7C974]',
    labelText: 'text-[#824B05] dark:text-[#F7C974]',
    activeTab: 'bg-[#B87414] text-white border-[#B87414]',
    dotBg: 'bg-[#B87414] dark:bg-[#F2BC5A]',
  },
  cobalt: {
    label: 'Cobalt',
    swatchHex: '#29548F',
    topStripe: 'bg-gradient-to-r from-[#214576] via-[#4C7EC2] to-[#193459]',
    sealBg: 'bg-[#E8F0FA] dark:bg-[#162742]',
    sealBorder: 'border-[#5481BD] dark:border-[#6A99D6]',
    sealText: 'text-[#1F4478] dark:text-[#9DC2F2]',
    labelText: 'text-[#1F4478] dark:text-[#9DC2F2]',
    activeTab: 'bg-[#29548F] text-white border-[#29548F]',
    dotBg: 'bg-[#29548F] dark:bg-[#7AA9E8]',
  },
  plum: {
    label: 'Plum',
    swatchHex: '#6B3F8A',
    topStripe: 'bg-gradient-to-r from-[#583273] via-[#9463B8] to-[#442559]',
    sealBg: 'bg-[#F2EAF9] dark:bg-[#2E1A3E]',
    sealBorder: 'border-[#8D61AD] dark:border-[#A97ECC]',
    sealText: 'text-[#522D6E] dark:text-[#D1B2EB]',
    labelText: 'text-[#522D6E] dark:text-[#D1B2EB]',
    activeTab: 'bg-[#6B3F8A] text-white border-[#6B3F8A]',
    dotBg: 'bg-[#6B3F8A] dark:bg-[#C29BE3]',
  },
  terracotta: {
    label: 'Terracotta',
    swatchHex: '#B64A36',
    topStripe: 'bg-gradient-to-r from-[#9C3C2A] via-[#DC7661] to-[#7D2E20]',
    sealBg: 'bg-[#FCEBE7] dark:bg-[#3A1C16]',
    sealBorder: 'border-[#D16B57] dark:border-[#DF8370]',
    sealText: 'text-[#8C3322] dark:text-[#F4A696]',
    labelText: 'text-[#8C3322] dark:text-[#F4A696]',
    activeTab: 'bg-[#B64A36] text-white border-[#B64A36]',
    dotBg: 'bg-[#B64A36] dark:bg-[#EB8E7B]',
  },
  slate: {
    label: 'Ink Slate',
    swatchHex: '#3C4A5E',
    topStripe: 'bg-gradient-to-r from-[#2D3847] via-[#62748E] to-[#232B38]',
    sealBg: 'bg-[#EBEEF3] dark:bg-[#1E2530]',
    sealBorder: 'border-[#64758D] dark:border-[#8094B0]',
    sealText: 'text-[#2D3847] dark:text-[#BAC7D9]',
    labelText: 'text-[#2D3847] dark:text-[#BAC7D9]',
    activeTab: 'bg-[#3C4A5E] text-white border-[#3C4A5E]',
    dotBg: 'bg-[#3C4A5E] dark:bg-[#95A8C4]',
  },
};

export function getFolderVisual(folder?: Folder | null): FolderVisual {
  if (!folder) return FOLDER_VISUALS.slate;
  return FOLDER_VISUALS[folder.color] ?? FOLDER_VISUALS.bordeaux;
}

export const DOC_TAG_VISUALS: Record<
  DocumentTag,
  {stripe: string; iconBg: string; iconText: string; labelText: string}
> = {
  CV: {
    stripe: 'bg-gradient-to-r from-[#7A1833] to-[#C13B63]',
    iconBg: 'bg-[#F7E6EB] dark:bg-[#401522]',
    iconText: 'text-[#7A1833] dark:text-[#F4A7BE]',
    labelText: 'text-[#7A1833] dark:text-[#F4A7BE]',
  },
  'Cover Letter': {
    stripe: 'bg-gradient-to-r from-[#B87414] to-[#E3A134]',
    iconBg: 'bg-[#FEF2DA] dark:bg-[#38250F]',
    iconText: 'text-[#824B05] dark:text-[#F7C974]',
    labelText: 'text-[#824B05] dark:text-[#F7C974]',
  },
  Transcript: {
    stripe: 'bg-gradient-to-r from-[#1F6E59] to-[#3A967D]',
    iconBg: 'bg-[#E4F4EF] dark:bg-[#14332A]',
    iconText: 'text-[#165443] dark:text-[#7FDAC1]',
    labelText: 'text-[#165443] dark:text-[#7FDAC1]',
  },
  Portfolio: {
    stripe: 'bg-gradient-to-r from-[#6B3F8A] to-[#9463B8]',
    iconBg: 'bg-[#F2EAF9] dark:bg-[#2E1A3E]',
    iconText: 'text-[#522D6E] dark:text-[#D1B2EB]',
    labelText: 'text-[#522D6E] dark:text-[#D1B2EB]',
  },
  Reference: {
    stripe: 'bg-gradient-to-r from-[#B64A36] to-[#DC7661]',
    iconBg: 'bg-[#FCEBE7] dark:bg-[#3A1C16]',
    iconText: 'text-[#8C3322] dark:text-[#F4A696]',
    labelText: 'text-[#8C3322] dark:text-[#F4A696]',
  },
  Other: {
    stripe: 'bg-gradient-to-r from-[#3C4A5E] to-[#62748E]',
    iconBg: 'bg-[#EBEEF3] dark:bg-[#1E2530]',
    iconText: 'text-[#2D3847] dark:text-[#BAC7D9]',
    labelText: 'text-[#2D3847] dark:text-[#BAC7D9]',
  },
};

export function getOrgMonogram(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((w) => !['of', 'the', 'and', 'for'].includes(w.toLowerCase()));
  if (words.length === 0) return 'A';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}
