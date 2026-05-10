import Link from "next/link";

function BrandStory() {
  return (
    <div className="flex my-24">
        <div>
            <h1 className="text-5xl text-[#1E2A3A] font-bold mb-10 ml-10">Our Brand Story</h1>
            <p className="text-[#1E2A3A] mb-6 ml-10 text-lg leading-relaxed">
                Inspired by a deep love for beauty and craftsmanship, 
                preziosa was born to bring timeless jewellery to women across the world.
                Every piece is thoughtfully designed and carefully crafted,
                blending precision with elegance—so you can express your individuality with confidence and grace.
            </p>
        </div>
        <img src="store.png" alt="Store" className="ml-6 mr-1  w-1/2 rounded-xl shadow-lg object-cover" />

    </div>
  )



}


export default BrandStory;