import type {Metadata} from 'next';
import SpouseWorkspace from '@/components/spouse/SpouseWorkspace';
export const metadata:Metadata={title:'Bạn đời & Vận duyên — Huyền Cơ Tử Vi',description:'Chân dung bạn đời, cách yêu và nhịp vận tình duyên năm năm qua cung Phu Thê, Mệnh–Thân và Phi Hóa tại Huyền Cơ Tử Vi.'};
export default function SpousePage(){return <SpouseWorkspace defaultYear={new Date().getUTCFullYear()}/>;}
