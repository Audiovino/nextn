
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function VideotutorialsPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Videotutoriales</CardTitle>
          <CardDescription>
            Aquí encontrarás videos que te ayudarán a sacar el máximo provecho de la plataforma.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="aspect-video w-full">
            <iframe 
              src="https://www.loom.com/embed/04f515b9f0bb42358c616b6ab1458692?sid=b961bd15-4e2f-4400-8d37-8de85e566c60" 
              frameBorder="0" 
              allowFullScreen
              className="w-full h-full rounded-lg"
            >
            </iframe>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
