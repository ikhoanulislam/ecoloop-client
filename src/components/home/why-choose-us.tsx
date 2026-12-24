import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Truck, MapPin, Wallet, Recycle, Bot } from "lucide-react";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { SignatureReveal } from "@/components/animations/signature-motion";
const features = [
 {title:"Convenient collection",text:"Arrange a pickup from your home or business.",icon:Truck,photo:"collection",large:true},
 {title:"Smart request tracking",text:"Follow your request through every stage.",icon:MapPin,photo:"tracking"},
 {title:"Transparent payments",text:"Understand your weight-based collection fee.",icon:Wallet,photo:"payment"},
 {title:"Responsible recycling",text:"Support material recovery and reuse.",icon:Recycle,photo:"facility"},
 {title:"EcoAI guidance",text:"Explore everyday recycling questions.",icon:Bot,photo:"ai"}
];
export default function WhyChooseUs(){return <section className="bg-[#f1f3ed] py-20 lg:py-28"><div className="corp-container"><SignatureReveal><p className="corp-label text-green-800">The EcoLoop difference</p><h2 className="corp-heading mt-5 max-w-3xl text-4xl md:text-6xl">Built around people. Designed for the planet.</h2></SignatureReveal><div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{features.map(({title,text,icon:Icon,photo,large},i)=>{const src=`/images/signature/${photo}.webp`;const hasPhoto=existsSync(join(process.cwd(),"public",src));return <SignatureReveal key={title} delay={i*.07} className={large?"sm:col-span-2 lg:row-span-2":""}><article className={`group relative isolate flex h-full flex-col justify-end overflow-hidden rounded-xl bg-[#123b2b] p-7 text-white ${large?"min-h-[440px]":"min-h-[212px]"}`} >{hasPhoto&&<><Image src={src} alt="" fill sizes={large?"(max-width: 640px) 100vw, 50vw":"(max-width: 640px) 100vw, 25vw"} className="object-cover transition-transform duration-700 group-hover:scale-105"/><div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/15"/></>}<div className="relative"><Icon className="mb-5 text-[#c4ee91]" size={30}/><h3 className="text-xl font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-white/80">{text}</p></div></article></SignatureReveal>})}</div><Link href="/about" className="corp-button corp-dark mt-8">Discover EcoLoop <ArrowUpRight size={18}/></Link></div></section>}
