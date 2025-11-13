import MapCart from "@/components/Cart";
import React from "react";
import { StyleSheet, View } from "react-native";
const cities=[
    {
        id:'1',
         latitude: 48.8566,
    longitude: 2.3522,
        name:"Casa blacka",
    description: 'Capital of France',
    },
    {
        id:'2',
         latitude: 48.8566,
    longitude: 2.3522,
        name:"Casa blacka",
    description: 'Capital of France',
    }
]
const initialRegion = {
  latitude: 48.8566,
  longitude: 2.3522,
  latitudeDelta: 10,
  longitudeDelta: 10,
};

export default function Cart(){
    return(
    <View style={styles.container}>
        <MapCart cities={cities} initialRegion={initialRegion}/>
    </View>
)}
const styles=StyleSheet.create({
    container:{
        flex:1
    }
})