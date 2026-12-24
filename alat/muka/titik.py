import mediapipe as mp,numpy as np,cv2,json
from PIL import Image
U='/mnt/user-data/uploads/';o={}
F=mp.solutions.face_mesh.FaceMesh(static_image_mode=True,refine_landmarks=True,max_num_faces=1,min_detection_confidence=.3)
for f,g in(('ec5f6bd2-image.jpg','p'),('0cb0ed3a-image.jpg','w'),('4cd605a7-image.jpg','s')):
    i=Image.open(U+f).convert('RGB');w,h=i.width/4,i.height/3
    for k in range(12):
        x,y=k%4*w,k//4*h;q=i.crop((int(x+8),int(y+8),int(x+w-8),int(y+h-8))).resize((560,560),3);q.save(f'/tmp/sel_{g}{k+1}.png')
        r=F.process(np.array(q)).multi_face_landmarks
        o[f'{g}{k+1}']=[[p.x*560,p.y*560] for p in r[0].landmark] if r else None
json.dump(o,open('/tmp/lm.json','w'));print(len(o),[k for k in o if not o[k]])
