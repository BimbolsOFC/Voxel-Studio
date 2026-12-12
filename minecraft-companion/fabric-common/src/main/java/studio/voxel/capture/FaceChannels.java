package studio.voxel.capture;
/** Signed gaze and positive expression coefficients keep separate ranges. */
public final class FaceChannels {
    public static float value(String name,float raw,CaptureConfig c){
        if(name.matches("voxelFinger(Left|Right)(Thumb|Index|Middle|Ring|Little)")){String wrist=name.contains("Left")?"leftWrist":"rightWrist";return c.enabled&&c.bodyTracking&&c.cpmLayers?Math.clamp(raw*c.sensitivity*c.blendingStrength*c.weights.getOrDefault(wrist,1f),0,1):0;}if(!c.faceTracking||!c.enabled||!c.cpmLayers)return 0;if(name.startsWith("voxelEye"))return Math.clamp(raw*c.facialIntensity,-1,1);float override=0;
        switch(c.expression){case "Happy","Laughing"->{if(name.startsWith("mouthSmile"))override=.9f;if(c.expression.equals("Laughing")&&name.equals("jawOpen"))override=.65f;}case "Sleeping"->{if(name.startsWith("eyeBlink"))override=1;}case "Surprised"->{if(name.equals("jawOpen")||name.equals("browInnerUp"))override=.8f;}case "Angry"->{if(name.startsWith("browDown"))override=.8f;}case "Sad"->{if(name.startsWith("mouthFrown")||name.equals("browInnerUp"))override=.6f;}case "Confused"->{if(name.equals("browOuterUpLeft"))override=.8f;}case "Embarrassed"->{if(name.startsWith("mouthSmile"))override=.4f;}}
        return Math.clamp(Math.max(raw,override)*c.facialIntensity,name.startsWith("voxelEye")?-1:0,1);
    }
}
