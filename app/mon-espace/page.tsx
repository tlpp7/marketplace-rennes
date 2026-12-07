import type {Metadata} from "next";
import AccountWorkspace from "@/components/AccountWorkspace";
export const metadata:Metadata={title:"Mon espace",robots:{index:false,follow:false}};
export const dynamic="force-dynamic";
export default function Dashboard(){return <main className="shell account-page"><AccountWorkspace/></main>}
