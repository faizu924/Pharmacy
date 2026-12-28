import React from "react";
import StockView from "../components/StockView";
import { usePharmacy } from "../context/PharmacyContext";

export default function StockPage() {
  const { medicines, updateStock, openModal, notify } = usePharmacy();

  return (
    <StockView
      medicines={medicines}
      updateStock={updateStock}
      openModal={openModal}
      notify={notify}
    />
  );
}
