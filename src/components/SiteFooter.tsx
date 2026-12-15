export default function SiteFooter({ className }: { className?: string }) {
  return <footer className={className}>
    <div className="mx-auto max-w-7xl">
      <p className="font-serif text-lg">Huyền Cơ Tử Vi</p>
      <p className="mt-2 text-xs leading-6">Nội dung luận giải được xây dựng theo hệ thống an sao và cách cục Tử Vi Đẩu Số, mang tính chất tham khảo và chiêm nghiệm.</p>
    </div>
  </footer>;
}
