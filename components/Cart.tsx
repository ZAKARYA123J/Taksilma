import React from "react";
import { StyleSheet, Text, View } from "react-native";
import MapView, { Callout, Marker, Region } from "react-native-maps";
type City= {
    id:string,
    name:string,
    latitude:number,
    longitude:number,
    description?:string
}
type MapProps ={
    cities:City[],
    initialRegion:Region,
    style?:object
}
export default function MapCart({cities,initialRegion,style}:MapProps){
     return(
        <MapView style={[styles.map,style]} initialRegion={initialRegion} provider="google">
          {cities.map((city) => (
  <Marker
    
    key={city.id}
    coordinate={{ latitude: city.latitude, longitude: city.longitude }}
  >
    <Callout>
        <View style={styles.callout}>
            <Text>{city.name}</Text>
            {city.description && 
            <Text>{city.description}</Text>}
        </View>
    </Callout>
  </Marker>
))}


        </MapView>
     )
}
const styles=StyleSheet.create({
   map:{
    width:'100%',
    height:'100%'
   },
   callout:{
    padding:8,
    maxWidth:200
   },
   title:{
    fontWeight:'bold',
    marginBottom:4
   }
})