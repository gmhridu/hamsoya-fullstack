interface ProdcutPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ProductIdPage({ params }: ProdcutPageProps) {
  const { id } = await params;

  return <div>Product ID: {id}</div>;
}
