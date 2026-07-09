import { useEffect } from "react";
import { ColorEncoder } from "../../utils";
import { Extensible_CellDataV2_1 as CellDataV2_1 } from "../csv-upload-dialog-v2-1";

interface ColorAttributeSelectorProps {
    // IMPORTANTLY, REMOVE ALL CellDataV2_1 to it
    // Since I don't want it to be hardcoded structure
    data: CellDataV2_1[];
    colorAttributeSelector: (d: CellDataV2_1) => string;
    // setColorAttributeSelector?: (f: (d: CellDataV2_1) => string) => void;
    colorEncoder: ColorEncoder<CellDataV2_1>;
    setColorEncoder: (enc: ColorEncoder<CellDataV2_1>) => void;
}
export default function ColorAttributeSelector({
    data, // not data subset
    colorAttributeSelector,
    // setColorAttributeSelector,
    colorEncoder,
    setColorEncoder
}: ColorAttributeSelectorProps) {
    useEffect(() => {
        console.log("ColorAttributeSelector data", data);
    }, [data]);
    return (
        <div>
            {/* Your component implementation here */}
        </div>
    );
}