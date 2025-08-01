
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
            <video 
              src="https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/V%C3%ADdeo%20sin%20t%C3%ADtulo%20%E2%80%90%20Hecho%20con%20Clipchamp.mp4?alt=media&token=eca737f8-db4c-4ed5-bf54-bfd3c123de8d" 
              controls
              className="w-full h-full rounded-lg"
            >
            </video>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
