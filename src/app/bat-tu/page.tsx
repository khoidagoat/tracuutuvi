import type { Metadata } from 'next';
import BatTuWorkspace from '@/components/battu/BatTuWorkspace';

const title='Bát Tự — Huyền Cơ Tử Vi';
const description='Lập Tứ Trụ theo Tiết Khí, xem Nhật Chủ, Ngũ Hành, Thập Thần, Đại Vận và vận trình năm tại Huyền Cơ Tử Vi.';
export const metadata:Metadata={title,description,openGraph:{title,description,locale:'vi_VN',type:'website'}};
export default function BatTuPage(){return <BatTuWorkspace defaultYear={new Date().getUTCFullYear()}/>;}
